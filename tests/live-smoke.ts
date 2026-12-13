// Live smoke test (hits CoinGecko, Solana RPC and Gemini). Not part of npm test. Never prints keys.
import { readFileSync } from "node:fs";
import type { Report } from "../lib/types";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

let cgCalls = 0, rpcCalls = 0, llmCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("coingecko")) cgCalls++; else if (url.includes("generativelanguage")) llmCalls++; else rpcCalls++;
  if (/airdrop|faucet/i.test(url + String(init?.body ?? ""))) throw new Error("airdrop/faucet call blocked");
  return realFetch(input, init);
}) as typeof fetch;

function show(label: string, r: Report) {
  console.log(`\n== ${label} ==`);
  console.log(`coin=${r.coin.coinId ?? "-"} mint=${r.coin.mint ?? "-"} mode=${r.mode} outlook=${r.outlook} score=${r.score} knockout=${r.knockout}${r.outOfScope ? " outOfScope=" + r.outOfScope.reason : ""}`);
  console.log("indicators: " + r.indicators.map((i) => `${i.id}=${i.score}${i.available ? "" : "(n/a)"} [${i.display}]`).join(" | "));
  console.log(`evidence=${r.evidence.length} trace=${r.trace.length} rejected=${r.rejected.length} findings=${r.findings.length} forced=${r.trace.filter((t) => t.kind === "forced").length} ms=${r.durationMs} budgetExceeded=${!!r.budgetExceeded} jsonKB=${Math.round(JSON.stringify(r).length / 1024)}`);
  for (const t of r.trace.filter((t) => t.name === "deterministic fallback")) console.log("fallback: " + t.detail);
  for (const x of r.rejected) console.log(`rejected ${x.agent}: ${x.why}`);
  console.log("crossChecks: " + r.crossChecks.map((c) => `${c.ok ? "ok" : "MISMATCH"}`).join(", "));
}

(async () => {
  const { analyze } = await import("../lib/engine/pipeline");
  const { clearCgCache } = await import("../lib/engine/coingecko");
  const { pickExampleMint } = await import("../lib/engine/example");
  show("bonk agentic", await analyze("bonk"));
  const key = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  clearCgCache();
  show("bonk deterministic", await analyze("bonk"));
  process.env.GEMINI_API_KEY = key;
  const pick = await pickExampleMint();
  console.log(`\nexample pick: ${pick ? pick.name + " " + pick.mint + " via " + pick.source : "none"}`);
  if (pick) show("fresh mint agentic", await analyze(pick.mint));
  console.log(`\ncalls: coingecko=${cgCalls} rpc=${rpcCalls} gemini=${llmCalls}`);
})().catch((e) => { console.error("smoke failed:", (e as Error).message); process.exit(1); });
