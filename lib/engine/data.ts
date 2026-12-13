// Data tools shared by agent A1/A2 (function calling) and the deterministic path.
// Each tool fetches, stores a trimmed copy as evidence, fills a slot and returns a compact summary.

import { cgGet } from "./coingecko";
import { readMint } from "./solana";
import { Ctx, type Slot } from "./context";
import { median, num } from "./format";
import type { TraceStep } from "../types";

type Agent = TraceStep["agent"];

export const DAY_MS = 86_400_000;

export function isMint(q: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q.trim());
}

export function coinPath(id: string) {
  return `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=true&developer_data=false&sparkline=false`;
}
export const chartPath = (id: string) => `/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=max&interval=daily`;
export const tokenInfoPath = (mint: string) => `/onchain/networks/solana/tokens/${mint}/info`;
export const poolsPath = (mint: string) => `/onchain/networks/solana/tokens/${mint}/pools`;
export const holdersPath = (mint: string) => `/onchain/networks/solana/tokens/${mint}/top_holders`;

function record(ctx: Ctx, agent: Agent, tool: string, detail: string, t0: number, ok: boolean, evidenceId?: string) {
  ctx.step({ agent, kind: "tool", name: tool, detail, evidenceId, ok, ms: Date.now() - t0 });
}

// ---------- trimming ----------

export interface CoinCore {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  categories: string[];
  platforms: Record<string, string>;
  watchlist_portfolio_users: number | null;
  genesis_date: string | null;
  market_data: {
    current_price_usd: number | null;
    market_cap_usd: number | null;
    fully_diluted_valuation_usd: number | null;
    total_volume_usd: number | null;
    market_cap_fdv_ratio: number | null;
    price_change_percentage_30d: number | null;
  };
}

export function trimCoin(d: any): CoinCore {
  const md = d?.market_data || {};
  return {
    id: d?.id,
    symbol: d?.symbol,
    name: d?.name,
    image: d?.image?.small || d?.image?.thumb || null,
    categories: Array.isArray(d?.categories) ? d.categories.filter(Boolean) : [],
    platforms: d?.platforms && typeof d.platforms === "object" ? d.platforms : {},
    watchlist_portfolio_users: num(d?.watchlist_portfolio_users),
    genesis_date: d?.genesis_date ?? null,
    market_data: {
      current_price_usd: num(md.current_price?.usd),
      market_cap_usd: num(md.market_cap?.usd),
      fully_diluted_valuation_usd: num(md.fully_diluted_valuation?.usd),
      total_volume_usd: num(md.total_volume?.usd),
      market_cap_fdv_ratio: num(md.market_cap_fdv_ratio),
      price_change_percentage_30d: num(md.price_change_percentage_30d),
    },
  };
}

export interface ChartCore {
  length: number;
  first: [number, number] | null;
  at30: [number, number] | null;
  last: [number, number] | null;
  note: string;
}

export function trimChart(d: any): ChartCore {
  const prices: [number, number][] = Array.isArray(d?.prices)
    ? d.prices.filter((p: unknown) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    : [];
  if (!prices.length) return { length: 0, first: null, at30: null, last: null, note: "no price points" };
  const last = prices[prices.length - 1];
  const target = last[0] - 30 * DAY_MS;
  let at30: [number, number] | null = null;
  for (const p of prices) {
    if (p[0] <= target) at30 = p;
    else break;
  }
  return {
    length: prices.length,
    first: prices[0],
    at30,
    last,
    note: "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points",
  };
}

export function trimTokenInfo(d: any) {
  const a = d?.data?.attributes || {};
  return {
    address: a.address ?? null,
    name: a.name ?? null,
    symbol: a.symbol ?? null,
    coingecko_coin_id: a.coingecko_coin_id ?? null,
    gt_score: num(a.gt_score),
    gt_score_details: a.gt_score_details ?? null,
    mint_authority: a.mint_authority ?? null,
    freeze_authority: a.freeze_authority ?? null,
    holders: a.holders ?? null,
    categories: a.categories ?? null,
    image_url: a.image_url ?? null,
  };
}

export function trimPools(d: any) {
  const list: any[] = Array.isArray(d?.data) ? d.data : [];
  return {
    count: list.length,
    pools: list.slice(0, 20).map((p) => ({
      address: p?.attributes?.address ?? null,
      name: p?.attributes?.name ?? null,
      dex: p?.relationships?.dex?.data?.id ?? null,
      reserve_in_usd: num(p?.attributes?.reserve_in_usd),
      pool_created_at: p?.attributes?.pool_created_at ?? null,
    })),
  };
}

// ---------- tools ----------

export async function toolSearch(ctx: Ctx, agent: Agent, query: string) {
  const t0 = Date.now();
  const path = `/search?query=${encodeURIComponent(query)}`;
  const r = await cgGet(path);
  const coins: any[] = Array.isArray((r.data as any)?.coins) ? (r.data as any).coins : [];
  const top = coins.slice(0, 8).map((c) => ({ id: c.id, name: c.name, symbol: c.symbol, market_cap_rank: c.market_cap_rank ?? null }));
  const id = r.ok ? ctx.addEvidence("coingecko", path, { coins: top, total: coins.length }) : undefined;
  record(ctx, agent, "search_coin", `query=${query}`, t0, r.ok, id);
  return { ok: r.ok, evidenceId: id, coins: top, status: r.status };
}

export async function toolCoin(ctx: Ctx, agent: Agent, coinId: string) {
  const t0 = Date.now();
  const path = coinPath(coinId);
  const r = await cgGet(path);
  if (!r.ok) {
    record(ctx, agent, "get_coin", `id=${coinId} http ${r.status}`, t0, false);
    return { ok: false, status: r.status };
  }
  const core = trimCoin(r.data);
  const id = ctx.addEvidence("coingecko", `/coins/${coinId}`, core);
  if (!ctx.coinId || ctx.coinId === coinId) ctx.fill("coin", { evidenceId: id, data: core });
  record(ctx, agent, "get_coin", `id=${coinId}`, t0, true, id);
  return { ok: true, evidenceId: id, coin: core };
}

export async function toolChart(ctx: Ctx, agent: Agent, coinId: string) {
  const t0 = Date.now();
  const path = chartPath(coinId);
  const r = await cgGet(path);
  const slot: Slot = coinId === "solana" && ctx.coinId !== "solana" ? "solChart" : "chart";
  if (!r.ok) {
    record(ctx, agent, "get_market_chart", `id=${coinId} http ${r.status}`, t0, false);
    if (r.status === 404 || r.status === 400) ctx.fill(slot, { unavailable: `market chart http ${r.status}` });
    return { ok: false, status: r.status };
  }
  const core = trimChart(r.data);
  const id = ctx.addEvidence("coingecko", path, core);
  ctx.fill(slot, { evidenceId: id, data: core });
  if (coinId === "solana" && ctx.coinId === "solana") ctx.fill("solChart", { evidenceId: id, data: core });
  record(ctx, agent, "get_market_chart", `id=${coinId} points=${core.length}`, t0, true, id);
  return { ok: true, evidenceId: id, chart: core };
}

export async function toolTokenInfo(ctx: Ctx, agent: Agent, mint: string) {
  const t0 = Date.now();
  const path = tokenInfoPath(mint);
  const r = await cgGet(path);
  if (!r.ok) {
    record(ctx, agent, "get_onchain_token", `mint=${mint} http ${r.status}`, t0, false);
    if (r.status === 404) ctx.fill("tokenInfo", { unavailable: "token not found on GeckoTerminal" });
    return { ok: false, status: r.status };
  }
  const core = trimTokenInfo(r.data);
  const id = ctx.addEvidence("coingecko", path, core);
  ctx.fill("tokenInfo", { evidenceId: id, data: core });
  record(ctx, agent, "get_onchain_token", `mint=${mint}`, t0, true, id);
  return { ok: true, evidenceId: id, token: core };
}

export async function toolPools(ctx: Ctx, agent: Agent, mint: string) {
  const t0 = Date.now();
  const path = poolsPath(mint);
  const r = await cgGet(path);
  if (!r.ok) {
    record(ctx, agent, "get_pools", `mint=${mint} http ${r.status}`, t0, false);
    if (r.status === 404) ctx.fill("pools", { unavailable: "no pools found" });
    return { ok: false, status: r.status };
  }
  const core = trimPools(r.data);
  const id = ctx.addEvidence("coingecko", path, core);
  ctx.fill("pools", { evidenceId: id, data: core });
  const total = core.pools.reduce((a, p) => a + (p.reserve_in_usd || 0), 0);
  record(ctx, agent, "get_pools", `mint=${mint} pools=${core.count}`, t0, true, id);
  return { ok: true, evidenceId: id, pool_count: core.count, sum_reserve_in_usd_top20: total, pools: core.pools.slice(0, 5) };
}

export async function toolTopHolders(ctx: Ctx, agent: Agent, mint: string) {
  const t0 = Date.now();
  const path = holdersPath(mint);
  const r = await cgGet(path);
  if (!r.ok) {
    record(ctx, agent, "get_top_holders", `mint=${mint} http ${r.status}`, t0, false);
    return { ok: false, status: r.status };
  }
  const list: any[] = (r.data as any)?.data?.attributes?.holders || [];
  const core = {
    holders: list.slice(0, 10).map((h) => ({ rank: h.rank ?? null, address: h.address ?? null, percentage: num(h.percentage), label: h.label ?? null })),
  };
  const id = ctx.addEvidence("coingecko", path, core);
  ctx.fill("topHolders", { evidenceId: id, data: core });
  record(ctx, agent, "get_top_holders", `mint=${mint}`, t0, true, id);
  return { ok: true, evidenceId: id, ...core };
}

export async function toolReadMint(ctx: Ctx, agent: Agent, mint: string) {
  const t0 = Date.now();
  const info = await readMint(mint);
  const data = info.ok
    ? { mintAuthority: info.mintAuthority, freezeAuthority: info.freezeAuthority, supply: info.supply, decimals: info.decimals, owner: info.owner }
    : { error: info.error, raw: info.raw };
  const id = ctx.addEvidence("solana-rpc", `getAccountInfo(${mint}, jsonParsed)`, data);
  if (info.ok) ctx.fill("rpcMint", { evidenceId: id, data: info });
  else if (info.error && /not found|not an SPL mint/.test(info.error)) ctx.fill("rpcMint", { evidenceId: id, unavailable: info.error, data: info });
  record(ctx, agent, "read_solana_mint", `mint=${mint}${info.ok ? "" : " " + info.error}`, t0, info.ok, id);
  return { ok: info.ok, evidenceId: id, ...data };
}

const GENERIC_CAT = /ecosystem|portfolio|alpha|launchpool|hodler|airdrop|listing|spotlight|made in|binance|coinbase|kraken|bybit|okx|gmci|index|holdings/i;

export function mainCategory(categories: string[]): string | null {
  return categories.find((c) => !GENERIC_CAT.test(c)) || categories[0] || null;
}

export async function toolPeers(ctx: Ctx, agent: Agent, categoryName?: string) {
  const t0 = Date.now();
  const coin = ctx.data<CoinCore>("coin");
  const name = categoryName || mainCategory(coin?.categories || []);
  if (!name) {
    ctx.fill("peers", { unavailable: "coin has no category" });
    record(ctx, agent, "get_category_peers", "no category", t0, false);
    return { ok: false, reason: "coin has no category" };
  }
  const list = await cgGet("/coins/categories/list");
  const cats: any[] = Array.isArray(list.data) ? (list.data as any[]) : [];
  const cat = cats.find((c) => String(c.name).toLowerCase() === name.toLowerCase());
  if (!cat) {
    ctx.fill("peers", { unavailable: `category "${name}" not found in /coins/categories/list` });
    record(ctx, agent, "get_category_peers", `category=${name} not mapped`, t0, false);
    return { ok: false, reason: "category not found" };
  }
  const path = `/coins/markets?vs_currency=usd&category=${encodeURIComponent(cat.category_id)}&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d`;
  const r = await cgGet(path);
  if (!r.ok || !Array.isArray(r.data)) {
    record(ctx, agent, "get_category_peers", `category=${cat.category_id} http ${r.status}`, t0, false);
    return { ok: false, status: r.status };
  }
  const rows = (r.data as any[]).map((c) => ({
    id: c.id as string,
    symbol: c.symbol as string,
    market_cap: num(c.market_cap),
    price_change_percentage_30d: num(c.price_change_percentage_30d_in_currency),
  }));
  const selfIdx = rows.findIndex((c) => c.id === ctx.coinId);
  const peers = rows.filter((c) => c.id !== ctx.coinId).slice(0, 20);
  const core = {
    category_id: cat.category_id,
    category_name: cat.name,
    listed: rows.length,
    coin_rank_in_category: selfIdx >= 0 ? selfIdx + 1 : null,
    peers,
  };
  const id = ctx.addEvidence("coingecko", path, core);
  const medCap = median(peers.map((p) => p.market_cap).filter((x): x is number => x !== null));
  const medRet = median(peers.map((p) => p.price_change_percentage_30d).filter((x): x is number => x !== null));
  ctx.calc.peer_category = cat.name;
  ctx.calc.peer_count = peers.length;
  ctx.calc.peer_median_market_cap_usd = medCap;
  ctx.calc.peer_median_return_30d_pct = medRet;
  ctx.calc.coin_rank_in_category = core.coin_rank_in_category;
  ctx.syncCalc();
  ctx.fill("peers", { evidenceId: id, data: core });
  record(ctx, agent, "get_category_peers", `category=${cat.category_id} peers=${peers.length}`, t0, true, id);
  return {
    ok: true,
    evidenceId: id,
    category: cat.name,
    peer_count: peers.length,
    coin_rank_in_category: core.coin_rank_in_category,
    peer_median_market_cap_usd: medCap,
    peer_median_return_30d_pct: medRet,
    coin_market_cap_usd: coin?.market_data.market_cap_usd ?? null,
    coin_return_30d_pct: coin?.market_data.price_change_percentage_30d ?? null,
    peers: peers.slice(0, 10),
  };
}

// ---------- input resolution (code, before A1) ----------

export interface Resolution {
  coinId: string | null;
  mint: string | null;
  note: string;
}

/**
 * Mint (base58, 32-44 chars) → onchain token info → coingecko_coin_id.
 * Otherwise exact coin id via /coins/{id}, else /search and the first coin with a Solana platform
 * (falls back to the first search hit, which is then scored without Solana indicators).
 */
export async function resolveInput(ctx: Ctx, query: string): Promise<Resolution> {
  const q = query.trim();
  if (isMint(q)) {
    const t = await toolTokenInfo(ctx, "code", q);
    const cid = t.ok ? (t.token?.coingecko_coin_id as string | null) : null;
    if (cid) {
      const c = await toolCoin(ctx, "code", cid);
      if (c.ok) return { coinId: cid, mint: q, note: `mint resolved to CoinGecko coin ${cid}` };
    }
    return { coinId: null, mint: q, note: t.ok ? "mint has no CoinGecko coin id; onchain data only" : `mint lookup http ${t.status}` };
  }
  const slug = q.toLowerCase().replace(/\s+/g, "-");
  if (/^[a-z0-9-]+$/.test(slug)) {
    const c = await toolCoin(ctx, "code", slug);
    if (c.ok && c.coin) {
      return { coinId: c.coin.id, mint: c.coin.platforms?.solana || null, note: `exact coin id ${c.coin.id}` };
    }
  }
  const s = await toolSearch(ctx, "code", q);
  if (!s.ok || !s.coins.length) return { coinId: null, mint: null, note: "no coin found for this query" };
  for (const hit of s.coins.slice(0, 3)) {
    const c = await toolCoin(ctx, "code", hit.id);
    if (c.ok && c.coin?.platforms?.solana) {
      // keep only the chosen coin in the coin slot
      ctx.fill("coin", { evidenceId: c.evidenceId, data: c.coin });
      return { coinId: hit.id, mint: c.coin.platforms.solana, note: `search hit ${hit.id} has a Solana mint` };
    }
  }
  const first = s.coins[0].id;
  const c = await toolCoin(ctx, "code", first);
  if (c.ok) ctx.fill("coin", { evidenceId: c.evidenceId, data: c.coin });
  return { coinId: c.ok ? first : null, mint: null, note: `no search hit has a Solana mint; using ${first} without Solana indicators` };
}

export function outOfScopeReason(categories: string[]): string | null {
  const stable = categories.find((c) => /stablecoin/i.test(c));
  if (stable) return `Stablecoins are out of scope (category "${stable}")`;
  const wrapped = categories.find((c) => /wrapped|bridged/i.test(c));
  if (wrapped) return `Wrapped or bridged assets are out of scope (category "${wrapped}")`;
  return null;
}
