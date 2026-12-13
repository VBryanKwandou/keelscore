// Computes the 10 indicator values from the evidence slots and scores them with lib/rubric.ts.
// Every computed value is written into ctx.calc (evidence "E-calc").

import type { IndicatorId, IndicatorResult } from "../types";
import {
  RUBRIC_BY_ID, ruleText, scoreAge, scoreAttention, scoreAuthority, isBurnedAuthority, scoreExcessReturn, scoreGt,
  scoreLiquidity, scoreMcFdv, scoreTop10, scoreTurnover, type Score,
} from "../rubric";
import type { Ctx } from "./context";
import { DAY_MS, type ChartCore, type CoinCore } from "./data";
import type { MintInfo } from "./solana";
import { fmtInt, fmtNum, fmtPct, fmtUsd, num } from "./format";

const NOT_SOLANA = "not a Solana token";
const NA = "data not available";

function make(
  id: IndicatorId, value: number | string | null, display: string, score: Score,
  evidenceIds: string[], available: boolean, extra: Partial<IndicatorResult> = {},
): IndicatorResult {
  const r = RUBRIC_BY_ID[id];
  return {
    id, dimension: r.dimension, name: r.name, value, display, score,
    rule: ruleText(id, score, available), evidenceIds: evidenceIds.concat(available ? ["E-calc"] : []), available, ...extra,
  };
}

function unavailable(id: IndicatorId, why: string, ev: string[] = []): IndicatorResult {
  return make(id, null, why, 0, ev, false, { reason: `${why}; scored 0.` });
}

export function chartReturn(c: ChartCore | undefined): number | null {
  if (!c?.at30 || !c.last || !(c.at30[1] > 0)) return null;
  return (c.last[1] / c.at30[1] - 1) * 100;
}

export function chartDays(c: ChartCore | undefined): number | null {
  if (!c?.first || !c.last) return null;
  return Math.floor((c.last[0] - c.first[0]) / DAY_MS) + 1;
}

export function computeIndicators(ctx: Ctx): IndicatorResult[] {
  const coin = ctx.data<CoinCore>("coin");
  const md = coin?.market_data;
  const hasCoin = !!coin;
  const hasMint = !!ctx.mint;
  const out: IndicatorResult[] = [];
  const c = ctx.calc;

  // D1a liquidity
  if (!hasMint) out.push(unavailable("D1a", NOT_SOLANA));
  else {
    const pools = ctx.data<{ pools: { reserve_in_usd: number | null }[] }>("pools");
    if (!pools) out.push(unavailable("D1a", NA, ctx.ev("pools")));
    else {
      const sum = pools.pools.reduce((a, p) => a + (p.reserve_in_usd || 0), 0);
      c.liquidity_usd = sum;
      out.push(make("D1a", sum, fmtUsd(sum), scoreLiquidity(sum), ctx.ev("pools"), true));
    }
  }

  // D1b turnover
  const vol = md?.total_volume_usd ?? null;
  const cap = md?.market_cap_usd ?? null;
  if (!hasCoin || vol === null || !cap) out.push(unavailable("D1b", NA, ctx.ev("coin")));
  else {
    const t = vol / cap;
    c.turnover = t;
    out.push(make("D1b", t, fmtNum(t, 4), scoreTurnover(t), ctx.ev("coin"), true));
  }

  // D1c attention
  const wl = coin?.watchlist_portfolio_users ?? null;
  if (wl === null) out.push(unavailable("D1c", NA, ctx.ev("coin")));
  else {
    c.watchlist_users = wl;
    out.push(make("D1c", wl, fmtInt(wl), scoreAttention(wl), ctx.ev("coin"), true));
  }

  // D2a / D2b authorities from Solana RPC (source of truth)
  const rpc = ctx.data<MintInfo>("rpcMint");
  for (const [id, key] of [["D2a", "mintAuthority"], ["D2b", "freezeAuthority"]] as const) {
    if (!hasMint) { out.push(unavailable(id, NOT_SOLANA)); continue; }
    if (!rpc || !rpc.ok) { out.push(unavailable(id, NA, ctx.ev("rpcMint"))); continue; }
    const a = rpc[key];
    const s = scoreAuthority(a);
    const ko = s === 0 && typeof a === "string";
    const short = typeof a === "string" ? `${a.slice(0, 4)}…${a.slice(-4)}` : "";
    const display = a === null ? "revoked" : isBurnedAuthority(a) ? `burned (${short})` : `set (${short})`;
    out.push(make(id, a === null ? "revoked" : String(a), display, s, ctx.ev("rpcMint"), true, ko ? { knockout: true } : {}));
  }

  // D2c top-10 share, D2d gt_score from onchain token info
  const ti = ctx.data<{ holders: any; gt_score: number | null }>("tokenInfo");
  if (!hasMint) out.push(unavailable("D2c", NOT_SOLANA));
  else {
    const top10 = num(ti?.holders?.distribution_percentage?.top_10);
    if (top10 === null) out.push(unavailable("D2c", NA, ctx.ev("tokenInfo")));
    else {
      c.top10_pct = top10;
      out.push(make("D2c", top10, fmtPct(top10, 2), scoreTop10(top10), ctx.ev("tokenInfo"), true));
    }
  }
  if (!hasMint) out.push(unavailable("D2d", NOT_SOLANA));
  else {
    const gt = ti?.gt_score ?? null;
    if (gt === null) out.push(unavailable("D2d", NA, ctx.ev("tokenInfo")));
    else {
      c.gt_score = gt;
      out.push(make("D2d", gt, fmtNum(gt, 1), scoreGt(gt), ctx.ev("tokenInfo"), true));
    }
  }

  // D3a 30-day return minus SOL 30-day return
  const chart = ctx.data<ChartCore>("chart");
  const sol = ctx.data<ChartCore>("solChart");
  const r = chartReturn(chart);
  const rs = chartReturn(sol);
  if (r === null || rs === null) out.push(unavailable("D3a", NA, ctx.ev("chart").concat(ctx.ev("solChart"))));
  else {
    const pp = r - rs;
    c.return_30d_pct = r;
    c.sol_return_30d_pct = rs;
    c.excess_return_pp = pp;
    out.push(make("D3a", pp, `${pp >= 0 ? "+" : ""}${pp.toFixed(1)} pp`, scoreExcessReturn(pp), ctx.ev("chart").concat(ctx.ev("solChart")), true));
  }

  // D3b market cap / FDV
  const fdv = md?.fully_diluted_valuation_usd ?? null;
  const ratio = md?.market_cap_fdv_ratio ?? (cap && fdv ? cap / fdv : null);
  if (ratio === null) out.push(unavailable("D3b", NA, ctx.ev("coin")));
  else {
    c.mc_fdv = ratio;
    out.push(make("D3b", ratio, fmtNum(ratio, 2), scoreMcFdv(ratio), ctx.ev("coin"), true));
  }

  // D3c days of history
  const days = chartDays(chart);
  if (days === null) out.push(unavailable("D3c", NA, ctx.ev("chart")));
  else {
    c.history_days = days;
    out.push(make("D3c", days, `${fmtInt(days)} days`, scoreAge(days), ctx.ev("chart"), true));
  }

  ctx.syncCalc();
  return out;
}
