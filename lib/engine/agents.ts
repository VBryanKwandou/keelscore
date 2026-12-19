// Agents A1 (data), A2 (research), A3 (scoring explanations). ReAct loops over function calling.
// Agents gather and explain; code owns every score and gates every number they write.

import type { Finding, IndicatorResult, Report } from "../types";
import { RUBRIC_BY_ID } from "../rubric";
import { Ctx, type Slot } from "./context";
import {
  toolChart, toolCoin, toolPeers, toolPools, toolReadMint, toolSearch, toolTokenInfo, toolTopHolders, type CoinCore,
} from "./data";
import { callModelHedged, type Content, type FunctionDecl } from "./gemini";
import { checkText, citedIds } from "./gate";
import { templateCounter, templateFindings, templateReason, templateSelfChecks } from "./templates";

export const MAX_STEPS = 8;
const BUDGET_MARGIN_MS = 6_000;

type AgentName = "A1" | "A2" | "A3";
type Executor = (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>;

export class BudgetError extends Error {}

/** ReAct loop: the model thinks, calls tools, reads results, until it answers or hits the step cap. */
async function reactLoop(
  ctx: Ctx, agent: AgentName, system: string, contents: Content[], tools: FunctionDecl[], exec: Executor,
  opts: { json?: boolean; maxSteps?: number; onFinal?: (text: string) => string | null } = {},
): Promise<string> {
  const max = opts.maxSteps ?? MAX_STEPS;
  let steps = 0;
  let lastText = "";
  while (steps < max) {
    if (ctx.overBudget(BUDGET_MARGIN_MS)) throw new BudgetError(`${agent} stopped: time budget reached`);
    steps += 1;
    const t0 = Date.now();
    // Hedged: a second model starts if the first is slow; the first answer wins.
    const reply = await callModelHedged({ system, contents, tools, json: opts.json, timeoutMs: Math.min(20_000, ctx.remaining() - BUDGET_MARGIN_MS / 2) });
    ctx.models.add(reply.model);
    ctx.step({
      agent, kind: "llm", name: `step ${steps}`, ok: true, ms: Date.now() - t0,
      detail: `${reply.model} · ` + (reply.calls.length ? `calls: ${reply.calls.map((c) => c.name).join(", ")}` : `answer (${reply.text.length} chars)`),
    });
    contents.push(reply.content);
    if (reply.calls.length) {
      // Independent tool calls run in parallel; order of responses matches order of calls.
      const parts = await Promise.all(reply.calls.map(async (c) => {
        let response: Record<string, unknown>;
        try {
          response = await exec(c.name, c.args);
        } catch (e) {
          response = { ok: false, error: (e as Error)?.message || "tool error" };
        }
        return { functionResponse: { name: c.name, response } };
      }));
      contents.push({ role: "user", parts });
      continue;
    }
    lastText = reply.text;
    const followUp = opts.onFinal?.(lastText) ?? null;
    if (followUp && steps < max) {
      contents.push({ role: "user", parts: [{ text: followUp }] });
      continue;
    }
    return lastText;
  }
  ctx.step({ agent, kind: "info", name: "step cap", detail: `stopped after ${max} steps`, ok: false });
  return lastText;
}

// ---------- A1 data agent ----------

export function requiredSlots(ctx: Ctx): Slot[] {
  const s: Slot[] = ["solChart"];
  if (ctx.coinId) s.push("coin", "chart");
  if (ctx.mint) s.push("tokenInfo", "pools", "rpcMint");
  return s;
}
export function missingSlots(ctx: Ctx): Slot[] {
  return requiredSlots(ctx).filter((s) => !ctx.has(s));
}

const A1_TOOLS: FunctionDecl[] = [
  { name: "search_coin", description: "Search CoinGecko for coins by name or symbol.", parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "get_coin", description: "CoinGecko coin detail: categories, platforms (Solana mint), watchlist users, market cap, FDV, 24h volume.", parameters: { type: "object", properties: { coin_id: { type: "string" } }, required: ["coin_id"] } },
  { name: "get_market_chart", description: "Daily USD price history (max range) for a CoinGecko coin id. Call it for the coin and for 'solana' (benchmark).", parameters: { type: "object", properties: { coin_id: { type: "string" } }, required: ["coin_id"] } },
  { name: "get_onchain_token", description: "GeckoTerminal token info for a Solana mint: gt_score, holders count and top-10 share, mint/freeze authority as reported by CoinGecko.", parameters: { type: "object", properties: { mint: { type: "string" } }, required: ["mint"] } },
  { name: "get_pools", description: "Solana liquidity pools of a mint with reserve_in_usd.", parameters: { type: "object", properties: { mint: { type: "string" } }, required: ["mint"] } },
  { name: "get_top_holders", description: "Top holders of a Solana mint (optional context).", parameters: { type: "object", properties: { mint: { type: "string" } }, required: ["mint"] } },
  { name: "read_solana_mint", description: "Read the mint account from Solana mainnet RPC: mintAuthority, freezeAuthority, supply, decimals. Source of truth for authorities.", parameters: { type: "object", properties: { mint: { type: "string" } }, required: ["mint"] } },
];

function a1Executor(ctx: Ctx): Executor {
  const coinOk = (id: unknown) => typeof id === "string" && (id === ctx.coinId || id === "solana");
  const mintOk = (m: unknown) => typeof m === "string" && !!ctx.mint && m === ctx.mint;
  const refuse = (why: string) => ({ ok: false, error: why });
  return async (name, args) => {
    switch (name) {
      case "search_coin": {
        const r = await toolSearch(ctx, "A1", String(args.query || ""));
        return { ok: r.ok, evidenceId: r.evidenceId, coins: r.coins };
      }
      case "get_coin": {
        if (!coinOk(args.coin_id)) return refuse(`only the resolved coin (${ctx.coinId}) may be fetched`);
        const r = await toolCoin(ctx, "A1", String(args.coin_id));
        if (!r.ok || !r.coin) return { ok: false, status: r.status };
        const c = r.coin;
        return { ok: true, evidenceId: r.evidenceId, name: c.name, categories: c.categories, solana_mint: c.platforms.solana || null, watchlist_portfolio_users: c.watchlist_portfolio_users, market_data: c.market_data };
      }
      case "get_market_chart": {
        if (!coinOk(args.coin_id)) return refuse(`only ${ctx.coinId} or solana are allowed`);
        const r = await toolChart(ctx, "A1", String(args.coin_id));
        if (!r.ok || !r.chart) return { ok: false, status: r.status };
        // The model needs to know the series exists, not every point: send a summary.
        const pts = r.chart as unknown as [number, number][];
        const first = pts[0], last = pts[pts.length - 1];
        return { ok: true, evidenceId: r.evidenceId, points: pts.length, firstDay: first ? new Date(first[0]).toISOString().slice(0, 10) : null, lastDay: last ? new Date(last[0]).toISOString().slice(0, 10) : null, lastPriceUsd: last ? last[1] : null };
      }
      case "get_onchain_token": {
        if (!mintOk(args.mint)) return refuse(`only the resolved mint (${ctx.mint}) is allowed`);
        const r = await toolTokenInfo(ctx, "A1", ctx.mint!);
        return r.ok ? { ok: true, evidenceId: r.evidenceId, ...r.token, gt_score_details: undefined } : { ok: false, status: r.status };
      }
      case "get_pools": {
        if (!mintOk(args.mint)) return refuse(`only the resolved mint (${ctx.mint}) is allowed`);
        return await toolPools(ctx, "A1", ctx.mint!);
      }
      case "get_top_holders": {
        if (!mintOk(args.mint)) return refuse(`only the resolved mint (${ctx.mint}) is allowed`);
        return await toolTopHolders(ctx, "A1", ctx.mint!);
      }
      case "read_solana_mint": {
        if (!mintOk(args.mint)) return refuse(`only the resolved mint (${ctx.mint}) is allowed`);
        return await toolReadMint(ctx, "A1", ctx.mint!);
      }
      default:
        return refuse(`unknown tool ${name}`);
    }
  };
}

const SLOT_TEXT: Record<Slot, string> = {
  coin: "get_coin for the coin", chart: "get_market_chart for the coin", solChart: "get_market_chart for 'solana'",
  tokenInfo: "get_onchain_token", pools: "get_pools", rpcMint: "read_solana_mint", peers: "get_category_peers", topHolders: "get_top_holders",
};

export async function runA1(ctx: Ctx): Promise<void> {
  const system = [
    "You are A1, the data agent of Keelscore. You gather data with tools; you never score.",
    "Collect every input the 10 indicators need, then reply with one short sentence saying you are done.",
    "Inputs: coin detail (get_coin), the coin's daily chart and the 'solana' chart (get_market_chart),",
    "and, when there is a Solana mint: get_onchain_token, get_pools, read_solana_mint. Call independent tools in parallel.",
    "Use only the coin id and mint given to you. Do not invent values.",
  ].join(" ");
  const have = (Object.keys(ctx.slots) as Slot[]).filter((s) => ctx.has(s));
  const user = `Coin id: ${ctx.coinId ?? "none (no CoinGecko listing)"}. Solana mint: ${ctx.mint ?? "none"}. Already in the evidence store: ${have.join(", ") || "nothing"}. Still needed: ${missingSlots(ctx).map((s) => SLOT_TEXT[s]).join("; ") || "nothing"}.`;
  let reprompted = false;
  await reactLoop(ctx, "A1", system, [{ role: "user", parts: [{ text: user }] }], A1_TOOLS, a1Executor(ctx), {
    onFinal: () => {
      const miss = missingSlots(ctx);
      ctx.step({ agent: "A1", kind: "gate", name: "inputs complete", detail: miss.length ? `missing: ${miss.join(", ")}` : "all indicator inputs present", ok: !miss.length });
      if (!miss.length || reprompted) return null;
      reprompted = true;
      return `Gate: these inputs are still missing: ${miss.map((s) => SLOT_TEXT[s]).join("; ")}. Call those tools now.`;
    },
  });
}

/** Code fetches whatever is still missing. Forced = A1 left it out. */
export async function fetchMissing(ctx: Ctx, forced: boolean): Promise<void> {
  const miss = missingSlots(ctx);
  const tasks = miss.map(async (s) => {
    if (forced) ctx.step({ agent: "code", kind: "forced", name: `fetch ${s}`, detail: `A1 did not provide ${s}; code fetched it`, ok: true });
    switch (s) {
      case "coin": return ctx.coinId && toolCoin(ctx, "code", ctx.coinId);
      case "chart": return ctx.coinId && toolChart(ctx, "code", ctx.coinId);
      case "solChart": return toolChart(ctx, "code", "solana");
      case "tokenInfo": return ctx.mint && toolTokenInfo(ctx, "code", ctx.mint);
      case "pools": return ctx.mint && toolPools(ctx, "code", ctx.mint);
      case "rpcMint": return ctx.mint && toolReadMint(ctx, "code", ctx.mint);
      default: return null;
    }
  });
  await Promise.all(tasks);
  for (const s of missingSlots(ctx)) {
    ctx.fill(s, { unavailable: "fetch failed after a real call" });
    ctx.step({ agent: "code", kind: "gate", name: `unavailable ${s}`, detail: "recorded as unavailable after a real call", ok: false });
  }
}

// ---------- gating helpers ----------

function gateFinding(ctx: Ctx, agent: "A2" | "A3", text: string, ids: string[], rejected: Report["rejected"]): string[] | null {
  const all = Array.from(new Set(ids.concat(citedIds(text)))).filter((id) => typeof id === "string");
  const known = new Set(ctx.evidence.map((e) => e.id));
  const bad = all.filter((id) => !known.has(id));
  if (!all.length || bad.length) {
    const why = !all.length ? "cites no evidence id" : `cites unknown evidence ${bad.join(", ")}`;
    rejected.push({ agent, text, why });
    ctx.step({ agent, kind: "gate", name: "number gate", detail: `rejected: ${why}`, ok: false });
    return null;
  }
  const g = checkText(text, all, ctx.evidence);
  if (!g.ok) {
    const why = `numbers not found in cited evidence: ${g.unmatched.join(", ")}`;
    rejected.push({ agent, text, why });
    ctx.step({ agent, kind: "gate", name: "number gate", detail: `rejected: ${why}`, ok: false });
    return null;
  }
  ctx.step({ agent, kind: "gate", name: "number gate", detail: `accepted (${g.checked} numbers checked)`, ok: true });
  return all;
}

// ---------- A2 research agent ----------

const A2_TOOLS: FunctionDecl[] = [
  {
    name: "get_category_peers",
    description: "Peers in the coin's main CoinGecko category: up to 20 coins with market cap and 30d return, plus code-computed medians and the coin's rank.",
    parameters: { type: "object", properties: { category: { type: "string", description: "Category name exactly as listed in the coin's categories; omit to use the main one." } } },
  },
];

export async function runA2(ctx: Ctx, rejected: Report["rejected"]): Promise<Finding[]> {
  const coin = ctx.data<CoinCore>("coin");
  const system = [
    "You are A2, the research agent of Keelscore, which gives a health and safety rating (not a price forecast). Compare the coin with peers in its main category. Do not predict prices.",
    "First call get_category_peers. Then answer with JSON only: {\"findings\":[{\"text\":string,\"evidenceIds\":[string]}]} with 3 to 6 findings.",
    "Every number you write must be copied from the cited evidence or from E-calc, with the same or fewer decimals. Cite evidence ids such as E3 or E-calc.",
    "Plain English, one or two sentences per finding, no advice to buy or sell.",
  ].join(" ");
  const user = JSON.stringify({
    coin: coin ? { id: coin.id, name: coin.name, categories: coin.categories, market_data: coin.market_data, evidence: ctx.ev("coin") } : null,
    computed_E_calc: ctx.calc,
  });
  const text = await reactLoop(ctx, "A2", system, [{ role: "user", parts: [{ text: user }] }], A2_TOOLS, async (name, args) => {
    if (name !== "get_category_peers") return { ok: false, error: "unknown tool" };
    return toolPeers(ctx, "A2", typeof args.category === "string" ? args.category : undefined);
  });
  if (!ctx.has("peers")) {
    ctx.step({ agent: "code", kind: "forced", name: "fetch peers", detail: "A2 did not call get_category_peers; code fetched it", ok: true });
    await toolPeers(ctx, "code");
  }
  const parsed = parseFindings(text);
  const out: Finding[] = [];
  for (const f of parsed.slice(0, 6)) {
    const ids = gateFinding(ctx, "A2", f.text, f.evidenceIds, rejected);
    if (ids) out.push({ text: f.text, evidenceIds: ids });
  }
  if (out.length < 3) {
    const fill = templateFindings(ctx).slice(0, 3 - out.length);
    if (fill.length) ctx.step({ agent: "code", kind: "info", name: "template findings", detail: `added ${fill.length} code-written findings to reach 3`, ok: true });
    out.push(...fill);
  }
  return out;
}

function parseFindings(text: string): { text: string; evidenceIds: string[] }[] {
  const j = parseLoose<{ findings?: unknown }>(text);
  const arr = Array.isArray(j?.findings) ? (j!.findings as unknown[]) : [];
  return arr
    .map((f) => f as { text?: unknown; evidenceIds?: unknown })
    .filter((f) => typeof f.text === "string" && f.text.trim())
    .map((f) => ({ text: String(f.text).trim(), evidenceIds: Array.isArray(f.evidenceIds) ? f.evidenceIds.map(String) : [] }));
}

function parseLoose<T>(text: string): T | null {
  const t = text.replace(/```(?:json)?/gi, "").trim();
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(t.slice(a, b + 1)) as T;
  } catch {
    return null;
  }
}

// ---------- A3 scoring agent ----------

export interface A3Out {
  counterArgument: string;
  selfChecks: string[];
}

export async function runA3(
  ctx: Ctx, indicators: IndicatorResult[], score: number, outlook: string, knockout: boolean, rejected: Report["rejected"],
): Promise<A3Out> {
  const system = [
    "You are A3, the scoring agent of Keelscore. Code has already set every indicator score; you cannot change them.",
    "Answer with JSON only: {\"reasons\":{\"D1a\":string,...one per indicator id},\"counterArgument\":string,\"selfChecks\":[string]}.",
    "Each reason is one sentence explaining the measured value against the rule and cites evidence ids in parentheses, e.g. (E4, E-calc).",
    "counterArgument: the strongest case against this health and safety rating, one paragraph, citing evidence ids.",
    "The rating describes the token's current health and safety, never a price outlook or forecast; do not predict prices.",
    "selfChecks: up to 4 concrete checks a user can do themselves (block explorer, GeckoTerminal, token unlock schedule).",
    "Every number must be copied from the cited evidence or E-calc with the same or fewer decimals. No buy or sell advice.",
  ].join(" ");
  const user = JSON.stringify({
    coin: { coinId: ctx.coinId, mint: ctx.mint },
    score, rating: outlook, knockout,
    indicators: indicators.map((i) => ({ id: i.id, name: i.name, value: i.value, display: i.display, score: i.score, rule: RUBRIC_BY_ID[i.id].thresholds.en, available: i.available, evidenceIds: i.evidenceIds })),
    computed_E_calc: ctx.calc,
  });
  const text = await reactLoop(ctx, "A3", system, [{ role: "user", parts: [{ text: user }] }], [], async () => ({ ok: false }), { json: true, maxSteps: 2 });
  const j = parseLoose<{ reasons?: Record<string, unknown>; counterArgument?: unknown; selfChecks?: unknown; scores?: unknown; score?: unknown }>(text) || {};
  if (j.scores !== undefined || j.score !== undefined) {
    ctx.step({ agent: "code", kind: "gate", name: "score lock", detail: "A3 emitted a score; ignored, code scores kept", ok: true });
  }
  for (const ind of indicators) {
    const r = j.reasons?.[ind.id];
    if (!ind.available) continue; // unavailable indicators keep the code reason
    if (typeof r === "string" && r.trim()) {
      const ids = gateFinding(ctx, "A3", r.trim(), ind.evidenceIds, rejected);
      if (ids) { ind.reason = r.trim(); continue; }
    }
    ind.reason = templateReason(ind);
  }
  let counter = typeof j.counterArgument === "string" ? j.counterArgument.trim() : "";
  if (!counter || !gateFinding(ctx, "A3", counter, [], rejected)) counter = templateCounter(indicators, score, outlook, knockout);
  const checks: string[] = [];
  if (Array.isArray(j.selfChecks)) {
    for (const s of j.selfChecks.slice(0, 4)) {
      if (typeof s !== "string" || !s.trim()) continue;
      const t = s.trim();
      // self-checks are instructions; they pass if they contain no unverified numbers
      const g = checkText(t, citedIds(t), ctx.evidence);
      if (g.ok) checks.push(t);
      else rejected.push({ agent: "A3", text: t, why: `numbers not found in evidence: ${g.unmatched.join(", ")}` });
    }
  }
  return { counterArgument: counter, selfChecks: checks.length ? checks : templateSelfChecks(ctx) };
}
