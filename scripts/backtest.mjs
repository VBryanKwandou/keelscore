// Keelscore backtest. Plain Node 20 ESM, no dependencies.
// Usage: npm run backtest   (reads COINGECKO_API_KEY from .env.local)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.join(ROOT, "data", "cache");
const OUT = path.join(ROOT, "data", "backtest-latest.json");
const BASE = "https://pro-api.coingecko.com/api/v3";
const DAY = 86400000;
const SHUFFLES = 10000;
const SEED = 20261208;

function readKey() {
  if (process.env.COINGECKO_API_KEY) return process.env.COINGECKO_API_KEY.trim();
  const f = path.join(ROOT, ".env.local");
  if (!fs.existsSync(f)) throw new Error(".env.local not found");
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*COINGECKO_API_KEY\s*=\s*(.*)\s*$/);
    if (m) return m[1].replace(/^["']|["']$/g, "").trim();
  }
  throw new Error("COINGECKO_API_KEY missing in .env.local");
}
const KEY = readKey();

// Throttle: at most 8 requests per second (one every 125 ms).
let last = 0;
async function throttle() {
  const wait = last + 125 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
}

async function cg(pathQ, cacheName) {
  const file = path.join(CACHE, cacheName + ".json");
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  for (let attempt = 0; attempt < 4; attempt++) {
    await throttle();
    const res = await fetch(BASE + pathQ, { headers: { "x-cg-pro-api-key": KEY, accept: "application/json" } });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 5000)); continue; }
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${pathQ}`);
    const json = await res.json();
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(json));
    return json;
  }
  throw new Error(`rate limited on ${pathQ}`);
}

// ---- Thresholds mirrored from the SPEC rubric table (lib/rubric.ts) ----
function scoreD1b(turnover) { // 24h volume / market cap
  if (turnover == null || !isFinite(turnover)) return null;
  if (turnover >= 0.01 && turnover <= 1.0) return 100;
  if ((turnover >= 0.002 && turnover < 0.01) || (turnover > 1.0 && turnover <= 3.0)) return 50;
  return 0;
}
function scoreD3a(excessPp) { // 30d return minus SOL 30d return, percentage points
  if (excessPp == null || !isFinite(excessPp)) return null;
  if (excessPp > 0) return 100;
  if (excessPp >= -20) return 50;
  return 0;
}
function scoreD3c(days) {
  if (days == null) return null;
  if (days >= 365) return 100;
  if (days >= 90) return 50;
  return 0;
}

// ---- Series helpers ----
const dayKey = (ms) => Math.floor(ms / DAY);
function toDayMap(arr) {
  const m = new Map();
  for (const [t, v] of arr || []) if (v != null && isFinite(v)) m.set(dayKey(t), v);
  return m;
}
function at(map, d, tol = 1) { // value on day d, else nearest earlier within tol days
  for (let i = 0; i <= tol; i++) if (map.has(d - i)) return map.get(d - i);
  return null;
}

// ---- Stats ----
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function ranks(xs) {
  const idx = xs.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const r = new Array(xs.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
    i = j + 1;
  }
  return r;
}
function pearson(a, b) {
  const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da === 0 || db === 0 ? 0 : num / Math.sqrt(da * db);
}
function spearmanPerm(x, y, seed) {
  const rx = ranks(x), ry = ranks(y);
  const rho = pearson(rx, ry);
  const rnd = mulberry32(seed);
  const perm = ry.slice();
  let extreme = 0;
  for (let s = 0; s < SHUFFLES; s++) {
    for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    if (Math.abs(pearson(rx, perm)) >= Math.abs(rho) - 1e-12) extreme++;
  }
  return { rho: round(rho, 4), pValue: round((extreme + 1) / (SHUFFLES + 1), 4) };
}
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a) => { const s = [...a].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const round = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d;

function terciles(rows, scoreKey) {
  // Sort by score ascending; ties broken by coin id so the split is deterministic.
  const s = [...rows].sort((a, b) => a[scoreKey] - b[scoreKey] || (a.id < b.id ? -1 : 1));
  const n = s.length, cut1 = Math.round(n / 3), cut2 = Math.round((2 * n) / 3);
  const groups = { low: s.slice(0, cut1), mid: s.slice(cut1, cut2), high: s.slice(cut2) };
  const out = {};
  for (const [k, g] of Object.entries(groups)) {
    const f = g.map((r) => r.fwd);
    out[k] = g.length ? {
      n: g.length,
      scoreRange: [round(g[0][scoreKey], 4), round(g[g.length - 1][scoreKey], 4)],
      meanForwardReturn: round(mean(f)), medianForwardReturn: round(median(f)),
      shareWithPositiveForwardReturn: round(f.filter((v) => v > 0).length / f.length),
    } : { n: 0 };
  }
  return out;
}

// ---- Main ----
const STABLE = /stablecoin/i, WRAPPED = /wrapped|bridged/i;

async function main() {
  const now = Date.now();
  const today = dayKey(now);
  const PRIMARY = ["T-180d", "T-90d"];
  const dates = [{ label: "T-365d", day: today - 365 }, { label: "T-270d", day: today - 270 }, { label: "T-180d", day: today - 180 }, { label: "T-90d", day: today - 90 }];

  const p1 = await cg("/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=250&page=1&sparkline=false", `markets-solana-ecosystem-p1-${today}`);
  const sol = await cg("/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily", `chart-solana-${today}`);
  const solP = toDayMap(sol.prices);

  // Category lists of stablecoins and wrapped/bridged assets, used to drop them from the universe.
  const catList = await cg("/coins/categories/list", `categories-list-${today}`);
  const exclCats = catList.filter((c) => STABLE.test(c.name) || WRAPPED.test(c.name));
  const excludedIds = new Map();
  for (const c of exclCats) {
    for (let page = 1; page <= 4; page++) {
      const rows = await cg(`/coins/markets?vs_currency=usd&category=${encodeURIComponent(c.category_id)}&per_page=250&page=${page}&sparkline=false`, `markets-${c.category_id}-p${page}-${today}`);
      if (!rows || !rows.length) break;
      for (const r of rows) if (!excludedIds.has(r.id)) excludedIds.set(r.id, `in category "${c.name}"`);
      if (rows.length < 250) break;
    }
  }

  const excluded = [];
  const universe = [];
  for (const c of p1) {
    if (excludedIds.has(c.id)) excluded.push({ id: c.id, symbol: c.symbol, reason: `out of scope: ${excludedIds.get(c.id)}` });
    else if (WRAPPED.test(c.name)) excluded.push({ id: c.id, symbol: c.symbol, reason: "out of scope: name says wrapped/bridged" });
    else universe.push(c);
  }

  const charts = {};
  for (const c of universe) {
    charts[c.id] = await cg(`/coins/${encodeURIComponent(c.id)}/market_chart?vs_currency=usd&days=max&interval=daily`, `chart-${c.id}-${today}`);
  }

  const all = [];
  const downside = [];
  for (const d of dates) {
    const rows = [];
    const exc = [];
    const solRet = (at(solP, d.day) && at(solP, d.day - 30)) ? at(solP, d.day) / at(solP, d.day - 30) - 1 : null;
    for (const c of universe) {
      const ch = charts[c.id];
      if (!ch || !ch.prices || !ch.prices.length) { exc.push({ id: c.id, reason: "no market_chart data" }); continue; }
      const P = toDayMap(ch.prices), M = toDayMap(ch.market_caps), V = toDayMap(ch.total_volumes);
      const first = Math.min(...P.keys());
      if (first > d.day - 30) { exc.push({ id: c.id, reason: "price history starts after T-30d (cannot compute 30-day return)" }); continue; }
      const pT = at(P, d.day), p30 = at(P, d.day - 30);
      const fwdDay = Math.min(d.day + 90, today);
      const pF = at(P, fwdDay, 2);
      if (pT == null || p30 == null) { exc.push({ id: c.id, reason: "missing price at T or T-30d" }); continue; }
      if (pF == null) { exc.push({ id: c.id, reason: "missing price at T+90d" }); continue; }
      const mT = at(M, d.day), vT = at(V, d.day);
      if (!mT || mT <= 0 || vT == null) { exc.push({ id: c.id, reason: "missing or zero market cap/volume at T (turnover undefined)" }); continue; }
      const turnover = vT / mT;
      const ret30 = pT / p30 - 1;
      const excessPp = (ret30 - solRet) * 100;
      const age = d.day - first;
      const s1 = scoreD1b(turnover), s2 = scoreD3a(excessPp), s3 = scoreD3c(age);
      const sub = round((s1 + s2 + s3) / 3, 1);
      // Downside path over (T, T+90d]: max drawdown from running peak (starting at price T), and minimum vs price T.
      let peak = pT, mdd = 0, minRel = 0;
      for (let k = d.day + 1; k <= fwdDay; k++) {
        const p = P.get(k); if (p == null) continue;
        if (p > peak) peak = p;
        mdd = Math.min(mdd, p / peak - 1);
        minRel = Math.min(minRel, p / pT - 1);
      }
      rows.push({ maxDrawdown90d: round(mdd, 5), minVsFormation90d: round(minRel, 5), collapsed70: minRel <= -0.7, id: c.id, symbol: c.symbol, turnover: round(turnover, 5), excess30dPp: round(excessPp, 2), ageDays: age,
        D1b: s1, D3a: s2, D3c: s3, subScore: sub, momentum30d: round(ret30, 5), fwd: round(pF / pT - 1, 5) });
    }
    const x = rows.map((r) => r.subScore), y = rows.map((r) => r.fwd), m = rows.map((r) => r.momentum30d);
    const z = rows.map((r) => r.maxDrawdown90d);
    const collapse = (key) => {
      const s = [...rows].sort((a, b) => a[key] - b[key] || (a.id < b.id ? -1 : 1));
      const n = s.length, c1 = Math.round(n / 3), c2 = Math.round((2 * n) / 3);
      const g = { low: s.slice(0, c1), mid: s.slice(c1, c2), high: s.slice(c2) };
      return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { n: v.length,
        meanMaxDrawdown90d: v.length ? round(mean(v.map((r) => r.maxDrawdown90d))) : null,
        medianMaxDrawdown90d: v.length ? round(median(v.map((r) => r.maxDrawdown90d))) : null,
        collapseRate70: v.length ? round(v.filter((r) => r.collapsed70).length / v.length) : null }]));
    };
    downside.push({
      formationDate: new Date(d.day * DAY).toISOString().slice(0, 10), label: d.label, n: rows.length,
      allCoinsCollapseRate70: rows.length ? round(rows.filter((r) => r.collapsed70).length / rows.length) : null,
      rubricSubScore: { spearmanVsMaxDrawdown: spearmanPerm(x, z, SEED + 2), terciles: collapse("subScore") },
      benchmarkMomentum30d: { spearmanVsMaxDrawdown: spearmanPerm(m, z, SEED + 3), terciles: collapse("momentum30d") },
    });
    all.push({
      formationDate: new Date(d.day * DAY).toISOString().slice(0, 10),
      label: d.label,
      forwardEndDate: new Date(Math.min(d.day + 90, today) * DAY).toISOString().slice(0, 10),
      solReturn30dBeforeT: solRet == null ? null : round(solRet, 5),
      n: rows.length,
      rubricSubScore: {
        spearman: spearmanPerm(x, y, SEED),
        terciles: terciles(rows, "subScore"),
        scoreDistribution: Object.fromEntries([...new Set(x)].sort((a, b) => a - b).map((v) => [String(v), x.filter((z) => z === v).length])),
      },
      benchmarkMomentum30d: { spearman: spearmanPerm(m, y, SEED + 1), terciles: terciles(rows, "momentum30d") },
      allCoinsMeanForwardReturn: rows.length ? round(mean(y)) : null,
      allCoinsMedianForwardReturn: rows.length ? round(median(y)) : null,
      excluded: exc,
      coins: rows,
    });
  }

  const results = all.filter((r) => PRIMARY.includes(r.label));
  const strip = (r) => ({ ...r, coins: undefined, excluded: undefined, excludedCount: r.excluded.length });
  const out = {
    generatedAt: new Date(now).toISOString(),
    method: [
      "For each formation date T, compute a historical rubric sub-score per coin from CoinGecko /coins/{id}/market_chart (daily) using the same thresholds as the live rubric:",
      "D1b turnover = total_volume(T) / market_cap(T): 100 if 0.01-1.0, 50 if 0.002-0.01 or 1.0-3.0, else 0.",
      "D3a = coin 30-day return to T minus SOL 30-day return to T, in percentage points: 100 if > 0, 50 if -20 to 0, else 0.",
      "D3c = days of price history before T: 100 if >= 365, 50 if >= 90, else 0.",
      "Sub-score = mean of D1b, D3a, D3c (equal weights). Forward return = price(T+90d)/price(T) - 1 (for T = today-90d the end point is the latest daily price).",
      "D1a (pool liquidity), D1c (watchlist users), D2a-D2d (mint/freeze authority, holder concentration, GeckoTerminal score) and D3b (market cap / FDV) cannot be reconstructed for past dates from CoinGecko and are excluded from the backtest sub-score.",
      `Statistics: Spearman rank correlation (average ranks for ties) between score and forward return; two-sided permutation p-value with ${SHUFFLES} shuffles, seeded PRNG (mulberry32, seed ${SEED}); terciles by score with ties broken by coin id; share of coins with positive forward return per tercile.`,
      "Benchmark: the same statistics with score = raw 30-day price momentum alone, to show whether the rubric adds anything over momentum.",
    ].join(" "),
    universe: {
      definition: "CoinGecko category solana-ecosystem, top 250 by market cap as of generatedAt, minus coins in any CoinGecko category whose name contains Stablecoin, Wrapped or Bridged, minus coins whose name contains Wrapped/Bridged.",
      listed: p1.length, outOfScope: excluded.length, inUniverse: universe.length, outOfScopeCoins: excluded,
    },
    thresholdsSource: "lib/rubric.ts, the same thresholds the live rubric uses; not tuned to the backtest.",
    results,
    robustness: {
      note: "Primary return test repeated on four formation dates (today-365d, -270d, -180d, -90d). The -180d and -90d entries equal the headline results. Per-coin rows for the two extra dates are omitted to keep the file small; rerun the script to inspect them.",
      results: all.map(strip),
    },
    exploratory: {
      label: "EXPLORATORY: chosen after the primary forward-return test failed. Not pre-registered; treat p-values as descriptive.",
      question: "Does the sub-score relate to downside risk (token health/survival) over the next 90 days?",
      definitions: {
        maxDrawdown90d: "Minimum over days T+1..T+90 of price / running peak - 1, with the peak starting at price(T). 0 = never below a prior peak; -0.8 = an 80% drop from a peak.",
        collapseRate70: "Share of coins whose price fell to 30% of price(T) or lower on any day within T+1..T+90 (a fall of 70% or more from the formation price).",
        reading: "Positive rho vs maxDrawdown90d means higher score went with shallower drawdowns (the direction the product would want).",
        method: "Same Spearman rank correlation and two-sided permutation test (10000 shuffles, seeded) as the primary test; same terciles; same thresholds.",
      },
      results: downside,
    },
    limitations: [
      "Survivorship bias: the universe is today's category list; coins that died or were delisted before today are missing, which inflates forward returns of low-score coins that survived.",
      "Small N; two headline formation dates (four in the robustness check), each with a 90-day horizon, all within about one year of market history.",
      "Only 3 of the 10 rubric indicators are reconstructable historically; the live score uses 10, so this checks part of the rubric, not all of it.",
      "Daily CoinGecko data; volume and market cap figures are aggregated across venues and can contain errors.",
      "This is a sanity check of the rubric's market-derived indicators, not a trading strategy; no fees, slippage or position sizing are modelled. Not investment advice.",
    ],
    attribution: "Data by CoinGecko (https://www.coingecko.com/en/api)",
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  for (const r of downside) console.log(`DOWNSIDE ${r.label} ${r.formationDate} N=${r.n} rubric rho=${r.rubricSubScore.spearmanVsMaxDrawdown.rho} p=${r.rubricSubScore.spearmanVsMaxDrawdown.pValue} collapse L/M/H=${["low","mid","high"].map(k=>r.rubricSubScore.terciles[k].collapseRate70).join("/")} | mom rho=${r.benchmarkMomentum30d.spearmanVsMaxDrawdown.rho} p=${r.benchmarkMomentum30d.spearmanVsMaxDrawdown.pValue} collapse L/M/H=${["low","mid","high"].map(k=>r.benchmarkMomentum30d.terciles[k].collapseRate70).join("/")} all=${r.allCoinsCollapseRate70}`);
  for (const r of all) {
    console.log(`${r.label} ${r.formationDate} N=${r.n} rubric rho=${r.rubricSubScore.spearman.rho} p=${r.rubricSubScore.spearman.pValue} | momentum rho=${r.benchmarkMomentum30d.spearman.rho} p=${r.benchmarkMomentum30d.spearman.pValue}`);
    for (const k of ["low", "mid", "high"]) {
      const t = r.rubricSubScore.terciles[k], b = r.benchmarkMomentum30d.terciles[k];
      console.log(`  ${k}: rubric n=${t.n} mean=${t.meanForwardReturn} median=${t.medianForwardReturn} pos=${t.shareWithPositiveForwardReturn} | mom mean=${b.meanForwardReturn} median=${b.medianForwardReturn} pos=${b.shareWithPositiveForwardReturn}`);
    }
  }
  console.log(`universe listed=${p1.length} outOfScope=${excluded.length} used=${universe.length}; wrote ${path.relative(ROOT, OUT)}`);
}

main().catch((e) => { console.error(String(e.message || e).replace(KEY, "***")); process.exit(1); });
