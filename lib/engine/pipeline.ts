// Pipeline: resolve (code) → A1 data → gate → indicators (code) → A2 research → gate → A3 reasons → gate → hash.
// Without a model key, when every model lane fails, or past the time budget, the same steps finish deterministically.

import type { Finding, Report } from "../types";
import { classify, computeSaw, isBurnedAuthority } from "../rubric";
import { reportHash } from "../hash";
import { Ctx } from "./context";
import { outOfScopeReason, resolveInput, toolPeers, type CoinCore } from "./data";
import { computeIndicators } from "./indicators";
import { BudgetError, fetchMissing, runA1, runA2, runA3 } from "./agents";
import { hasModel, modelLanes } from "./gemini";
import { templateCounter, templateFindings, templateReason, templateSelfChecks } from "./templates";
import type { MintInfo } from "./solana";
import { tidyNumbers } from "./format";

export class NotFoundError extends Error {}

export interface AnalyzeOptions {
  budgetMs?: number;
  forceDeterministic?: boolean;
}

export async function analyze(query: string, opts: AnalyzeOptions = {}): Promise<Report> {
  const ctx = new Ctx(opts.budgetMs ?? 50_000);
  const asOf = new Date().toISOString();
  let agentic = !opts.forceDeterministic && hasModel();
  const rejected: Report["rejected"] = [];
  const agentsRun: ("A1" | "A2" | "A3")[] = [];
  ctx.step({ agent: "code", kind: "info", name: "mode", detail: agentic ? `agentic (${modelLanes().map((l) => l.model).join(", then ")})` : opts.forceDeterministic ? "deterministic (requested)" : "deterministic (no model key)", ok: true });

  const fallback = (agent: string, e: unknown) => {
    agentic = false;
    if (e instanceof BudgetError) ctx.budgetExceeded = true;
    const msg = e instanceof Error ? e.message : String(e);
    ctx.step({ agent: "code", kind: "info", name: "deterministic fallback", detail: `${agent}: ${msg}; finishing deterministically`, ok: false });
  };

  // 1. Resolve the input (code).
  const res = await resolveInput(ctx, query);
  ctx.step({ agent: "code", kind: "info", name: "resolve", detail: res.note, ok: !!(res.coinId || res.mint) });
  if (!res.coinId && !res.mint) throw new NotFoundError(`No CoinGecko coin or Solana token found for "${query}"`);
  ctx.coinId = res.coinId;
  ctx.mint = res.mint;
  const coin0 = ctx.data<CoinCore>("coin");

  // 2. Out of scope: stablecoins, wrapped and bridged assets.
  const oos = coin0 ? outOfScopeReason(coin0.categories) : null;
  if (oos) {
    ctx.step({ agent: "code", kind: "gate", name: "scope", detail: oos, ok: false });
    return finish(ctx, query, asOf, [], { outOfScope: { reason: oos } });
  }

  // 3. A1 data agent, then the input gate; code fetches anything still missing.
  if (agentic) {
    try {
      await runA1(ctx);
      agentsRun.push("A1");
    } catch (e) {
      fallback("A1", e);
    }
  }
  await fetchMissing(ctx, agentic);
  const coin = ctx.data<CoinCore>("coin");
  if (!ctx.mint && coin?.platforms?.solana) ctx.mint = coin.platforms.solana;

  // 4. Scores: code only.
  const indicators = computeIndicators(ctx);
  const knockout = indicators.some((i) => i.knockout);
  const score = computeSaw(indicators.map((i) => i.score));
  const outlook = classify(score, knockout);
  ctx.calc.score = score;
  ctx.syncCalc();
  ctx.step({ agent: "code", kind: "info", name: "score", detail: `SAW mean ${score}, rating ${outlook}${knockout ? " (knockout)" : ""}`, ok: true });

  // 5. A2 research.
  let findings: Finding[] = [];
  if (agentic && ctx.overBudget(12_000)) fallback("A2", new BudgetError("time budget reached before A2"));
  if (agentic) {
    try {
      findings = await runA2(ctx, rejected);
      agentsRun.push("A2");
    } catch (e) {
      fallback("A2", e);
    }
  }
  if (!findings.length) {
    if (!ctx.has("peers") && !ctx.overBudget(4_000)) await toolPeers(ctx, "code");
    findings = templateFindings(ctx);
  }

  // 6. A3 reasons, counter-argument and self-checks.
  let counterArgument = "";
  let selfChecks: string[] = [];
  if (agentic && ctx.overBudget(10_000)) fallback("A3", new BudgetError("time budget reached before A3"));
  if (agentic) {
    try {
      const a3 = await runA3(ctx, indicators, score, outlook, knockout, rejected);
      counterArgument = a3.counterArgument;
      selfChecks = a3.selfChecks;
      agentsRun.push("A3");
    } catch (e) {
      fallback("A3", e);
    }
  }
  for (const i of indicators) if (!i.reason) i.reason = templateReason(i);
  if (!counterArgument) counterArgument = templateCounter(indicators, score, outlook, knockout);
  if (!selfChecks.length) selfChecks = templateSelfChecks(ctx);

  return finish(ctx, query, asOf, agentsRun, { indicators, score, outlook, knockout, findings, counterArgument, selfChecks, rejected });
}

function crossChecks(ctx: Ctx): Report["crossChecks"] {
  const out: Report["crossChecks"] = [];
  const rpc = ctx.data<MintInfo>("rpcMint");
  const ti = ctx.data<{ mint_authority: string | null; freeze_authority: string | null }>("tokenInfo");
  if (!rpc?.ok || !ti) return out;
  const cgRevoked = (v: string | null) => (v === null || v === "no" ? true : v === "yes" ? false : !v ? null : false);
  for (const [name, cg, chain] of [
    ["mint authority: CoinGecko vs Solana RPC", ti.mint_authority, rpc.mintAuthority],
    ["freeze authority: CoinGecko vs Solana RPC", ti.freeze_authority, rpc.freezeAuthority],
  ] as const) {
    const a = cgRevoked(cg);
    const burned = isBurnedAuthority(chain);
    const b = chain === null || burned;
    const chainText = chain === null ? "null (revoked)" : burned ? `${String(chain)} (burn address, no one can sign for it)` : String(chain);
    out.push({
      name,
      ok: a === b,
      detail: `CoinGecko reports ${cg === null ? "null" : JSON.stringify(cg)}, Solana RPC reports ${chainText}${a === b ? "" : "; mismatch, the RPC value is used"}`,
    });
  }
  return out;
}

async function finish(ctx: Ctx, query: string, asOf: string, agentsRun: ("A1" | "A2" | "A3")[], part: Partial<Report>): Promise<Report> {
  const coin = ctx.data<CoinCore>("coin");
  const ti = ctx.data<{ name: string | null; symbol: string | null; image_url: string | null }>("tokenInfo");
  if (ctx.budgetExceeded) ctx.step({ agent: "code", kind: "info", name: "time budget", detail: "analysis passed the time budget; remaining steps were finished deterministically", ok: false });
  ctx.syncCalc();
  const report: Report = {
    version: "keelscore/v1",
    mode: agentsRun.length === 3 ? "agentic" : agentsRun.length ? "partial" : "deterministic",
    agentsRun,
    query,
    asOf,
    coin: {
      coinId: ctx.coinId,
      mint: ctx.mint,
      name: coin?.name || ti?.name || ctx.mint || query,
      symbol: (coin?.symbol || ti?.symbol || "").toUpperCase(),
      image: coin?.image || ti?.image_url || undefined,
      categories: coin?.categories || [],
      priceUsd: coin?.market_data.current_price_usd ?? null,
      marketCapUsd: coin?.market_data.market_cap_usd ?? null,
    },
    indicators: [],
    score: null,
    outlook: null,
    knockout: false,
    findings: [],
    counterArgument: "",
    selfChecks: [],
    rejected: [],
    crossChecks: crossChecks(ctx),
    evidence: ctx.evidence,
    trace: ctx.trace,
    hash: "",
    attribution: "Powered by CoinGecko API",
    ...(agentsRun.length ? { model: Array.from(ctx.models).join(", ") } : {}),
    ...part,
  };
  // Readable numbers in agent prose (after the gate, before the hash).
  report.findings = report.findings.map((f) => ({ ...f, text: tidyNumbers(f.text) }));
  report.counterArgument = tidyNumbers(report.counterArgument);
  report.selfChecks = report.selfChecks.map(tidyNumbers);
  report.indicators = report.indicators.map((i) => (i.reason ? { ...i, reason: tidyNumbers(i.reason) } : i));
  report.durationMs = Date.now() - ctx.started;
  if (ctx.budgetExceeded) report.budgetExceeded = true;
  report.hash = await reportHash(report);
  return report;
}
