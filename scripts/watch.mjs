#!/usr/bin/env node
// Keelscore watcher: runs on a schedule with nobody at the keyboard (.github/workflows/watch.yml).
// For each coin in watch/watchlist.json it calls the live /api/analyze (the same three agents,
// the same code scoring, the same number gate) and compares the result with watch/state.json.
// It writes a brief only when the rating changes or a mint/freeze knockout appears, or when the agents
// themselves stop or come back (a watcher that loses its model must say so, not just log it).
// Every run, quiet or not, is appended to watch/runs.jsonl so the history can be audited.
// Optional delivery: DISCORD_WEBHOOK_URL, or TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID.
// A failed analysis is logged as an error and the previous state is kept; nothing is guessed.

import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const DIR = join(ROOT, "watch");
const BASE = process.env.KEELSCORE_URL || "https://keelscore.vercel.app";
const TIMEOUT_MS = 70_000;
const PAUSE_MS = Number(process.env.WATCH_PAUSE_MS ?? 10_000); // between coins, to stay inside free model limits

const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback);

async function analyze(query) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${BASE}/api/analyze`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
        signal: ctrl.signal,
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
      return body;
    } catch (e) {
      if (attempt === 2) throw e;
    } finally {
      clearTimeout(timer);
    }
  }
}

function summary(r) {
  const knock = r.indicators.filter((i) => i.knockout);
  return {
    outlook: r.outlook,
    score: r.score,
    knockout: r.knockout,
    knockoutReasons: knock.map((i) => `${i.id} ${i.name}: ${i.display} [${i.evidenceIds.join(", ")}]`),
    noData: r.indicators.filter((i) => !i.available).map((i) => i.id),
    mode: r.mode,
    agentsRun: r.agentsRun || [],
    ...(r.model ? { model: r.model } : {}),
    ...(r.mode === "agentic" ? {} : { fallback: r.trace?.find((t) => t.name === "deterministic fallback")?.detail || "no model key" }),
    rejected: r.rejected.length,
    hash: r.hash,
    asOf: r.asOf,
  };
}

function briefFor(query, r, prev, now, why) {
  const lines = [];
  lines.push(`## ${r.coin.name} (${(r.coin.symbol || "").toUpperCase()})`);
  lines.push("");
  lines.push(`- Trigger: ${why}`);
  lines.push(`- Rating: ${prev ? `${prev.outlook} ${prev.score} → ` : ""}**${now.outlook} ${now.score}**`);
  if (now.knockout) lines.push(`- Knockout: ${now.knockoutReasons.join("; ")}`);
  if (now.noData.length) lines.push(`- No data (counted as 0): ${now.noData.join(", ")}`);
  lines.push(`- Mode: ${now.mode}${now.agentsRun.length ? ` (${now.agentsRun.join(" ")})` : ""}`);
  const changed = r.indicators.filter((i) => prev?.indicatorScores && prev.indicatorScores[i.id] !== undefined && prev.indicatorScores[i.id] !== i.score);
  if (changed.length) {
    lines.push("- Checks that moved:");
    for (const i of changed) lines.push(`  - ${i.id} ${i.name}: ${prev.indicatorScores[i.id]} → ${i.score} (${i.display}) [${i.evidenceIds.join(", ")}]`);
  }
  if (r.findings.length) {
    lines.push("- Agent findings that passed the number gate:");
    for (const f of r.findings.slice(0, 3)) lines.push(`  - ${f.text} [${f.evidenceIds.join(", ")}]`);
  }
  if (r.rejected.length) {
    lines.push(`- Sentences rejected by the number gate (${r.rejected.length}):`);
    for (const x of r.rejected) lines.push(`  - ${x.agent}: "${x.text}" (why: ${x.why})`);
  }
  lines.push(`- Report hash (not recorded on chain by the watcher): \`${now.hash}\``);
  lines.push(`- Open: ${BASE}/analyze?q=${encodeURIComponent(query)}`);
  lines.push("");
  return lines.join("\n");
}

async function deliver(text) {
  const out = [];
  if (process.env.DISCORD_WEBHOOK_URL) {
    const res = await fetch(process.env.DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: text.slice(0, 1900) }),
    });
    out.push(`discord ${res.status}`);
  }
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: text.slice(0, 4000), disable_web_page_preview: true }),
    });
    out.push(`telegram ${res.status}`);
  }
  return out;
}

async function main() {
  mkdirSync(join(DIR, "briefs"), { recursive: true });
  const list = readJson(join(DIR, "watchlist.json"), { coins: [] }).coins;
  const state = readJson(join(DIR, "state.json"), {});
  const runAt = new Date().toISOString();
  const results = [];
  const briefs = [];

  for (const [n, query] of list.entries()) {
    if (n) await new Promise((done) => setTimeout(done, PAUSE_MS));
    try {
      const r = await analyze(query);
      if (r.outOfScope) {
        results.push({ query, status: "out_of_scope", reason: r.outOfScope.reason });
        continue;
      }
      const now = summary(r);
      const prev = state[query];
      let why = null;
      if (!prev) {
        if (now.knockout) why = "first check found a knockout";
      } else {
        if (prev.outlook !== now.outlook) why = `rating changed from ${prev.outlook} to ${now.outlook}`;
        if (now.knockout && !prev.knockout) why = (why ? why + "; " : "") + "knockout appeared";
      }
      if (why) briefs.push(briefFor(query, r, prev, now, why));
      state[query] = { ...now, indicatorScores: Object.fromEntries(r.indicators.map((i) => [i.id, i.score])) };
      results.push({ query, status: prev ? (why ? "changed" : "unchanged") : why ? "changed" : "baseline", ...now });
    } catch (e) {
      results.push({ query, status: "error", error: String(e?.message || e) });
    }
  }

  // Agent health for the whole run: "on" only when every scored coin went through all three agents.
  const scored = results.filter((x) => x.mode);
  const off = scored.filter((x) => x.mode !== "agentic");
  const agents = !scored.length ? "unknown" : !off.length ? "on" : off.length === scored.length ? "off" : "partial";
  const before = readJson(join(DIR, "health.json"), {}).agents;
  if (agents !== "unknown") {
    if (agents !== (before ?? "on")) {
      briefs.unshift([
        "## Watcher health",
        "",
        `- Agents: ${before ?? "on"} → **${agents}** (${scored.length - off.length} of ${scored.length} coins went through all three agents)`,
        ...(off.length ? [`- Reason: ${off[0].fallback}`, "- Ratings below still hold: code computes every score, with or without a model. Agent sentences are missing."] : []),
        "",
      ].join("\n"));
    }
    writeFileSync(join(DIR, "health.json"), JSON.stringify({ agents, runAt }, null, 2) + "\n");
  }

  let delivered = [];
  if (briefs.length) {
    const text = `# Keelscore watcher brief, ${runAt.slice(0, 16).replace("T", " ")} UTC\n\nData powered by CoinGecko API. Authority reads from Solana RPC.\n\n${briefs.join("\n")}`;
    const file = join(DIR, "briefs", `${runAt.slice(0, 13).replace(/[:T]/g, "-")}.md`);
    writeFileSync(file, text);
    writeFileSync(join(DIR, "latest-brief.md"), text);
    delivered = await deliver(text).catch((e) => [`delivery error: ${e.message}`]);
  }

  writeFileSync(join(DIR, "state.json"), JSON.stringify(state, null, 2) + "\n");
  appendFileSync(join(DIR, "runs.jsonl"), JSON.stringify({ runAt, source: BASE, agents, briefs: briefs.length, delivered, results }) + "\n");
  console.log(`run ${runAt}: ${results.map((x) => `${x.query}=${x.status}${x.outlook ? `(${x.outlook} ${x.score})` : ""}`).join(", ")}; agents ${agents}; briefs ${briefs.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
