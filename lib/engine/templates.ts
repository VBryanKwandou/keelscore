// Code-written text for the deterministic path and for anything an agent fails to deliver.
// Every number here comes from code, so it is correct by construction.

import type { Finding, IndicatorResult } from "../types";
import { RUBRIC_BY_ID } from "../rubric";
import type { Ctx } from "./context";
import type { CoinCore } from "./data";
import { fmtPct, fmtUsd } from "./format";

const cite = (ids: string[]) => (ids.length ? ` (${ids.join(", ")})` : "");

export function templateReason(ind: IndicatorResult): string {
  if (!ind.available) return ind.reason || "Data not available; scored 0.";
  const rule = RUBRIC_BY_ID[ind.id].thresholds.en;
  const ko = ind.knockout ? " This is a knockout: the rating is Risky whatever the total score." : "";
  return `${ind.name} is ${ind.display}, which scores ${ind.score} under the rule "${rule}"${cite(ind.evidenceIds)}.${ko}`;
}

export function templateFindings(ctx: Ctx): Finding[] {
  const out: Finding[] = [];
  const coin = ctx.data<CoinCore>("coin");
  const c = ctx.calc;
  const peersEv = ctx.ev("peers");
  const coinEv = ctx.ev("coin");
  const cat = typeof c.peer_category === "string" ? c.peer_category : null;
  if (cat && typeof c.coin_rank_in_category === "number") {
    out.push({ text: `${coin?.name ?? "The coin"} ranks #${c.coin_rank_in_category} by market cap among the coins CoinGecko lists in "${cat}".`, evidenceIds: peersEv.concat("E-calc") });
  }
  const cap = coin?.market_data.market_cap_usd ?? null;
  if (cat && typeof c.peer_median_market_cap_usd === "number" && cap !== null) {
    const rel = cap >= c.peer_median_market_cap_usd ? "above" : "below";
    out.push({ text: `Its market cap of ${fmtUsd(cap)} is ${rel} the median of ${c.peer_count} category peers, ${fmtUsd(c.peer_median_market_cap_usd)}.`, evidenceIds: coinEv.concat(peersEv, "E-calc") });
  }
  const r30 = coin?.market_data.price_change_percentage_30d ?? null;
  if (cat && typeof c.peer_median_return_30d_pct === "number" && r30 !== null) {
    const rel = r30 >= c.peer_median_return_30d_pct ? "better than" : "worse than";
    out.push({ text: `Over 30 days the coin moved ${fmtPct(r30)}, ${rel} the peer median of ${fmtPct(c.peer_median_return_30d_pct)}.`, evidenceIds: coinEv.concat(peersEv, "E-calc") });
  }
  if (typeof c.liquidity_usd === "number") {
    out.push({ text: `Its Solana pools hold ${fmtUsd(c.liquidity_usd)} in reserves in total.`, evidenceIds: ctx.ev("pools").concat("E-calc") });
  }
  if (typeof c.top10_pct === "number") {
    out.push({ text: `The ten largest holders own ${fmtPct(c.top10_pct, 2)} of the supply.`, evidenceIds: ctx.ev("tokenInfo").concat("E-calc") });
  }
  if (typeof c.history_days === "number") {
    out.push({ text: `CoinGecko has ${c.history_days} days of daily price history for it.`, evidenceIds: ctx.ev("chart").concat("E-calc") });
  }
  if (!out.length) out.push({ text: "Not enough market data was available to compare this token with a category.", evidenceIds: ctx.evidence.slice(0, 1).map((e) => e.id) });
  return out.slice(0, 6);
}

export function templateCounter(inds: IndicatorResult[], score: number, outlook: string, knockout: boolean): string {
  const weak = inds.filter((i) => i.score === 0).map((i) => `${i.id} ${i.name.toLowerCase()}`);
  const strong = inds.filter((i) => i.score === 100).map((i) => `${i.id} ${i.name.toLowerCase()}`);
  if (knockout) {
    return `The rating is Risky because an authority is still set, but an authority holder can be a multisig or a team that never uses it; the other indicators (${strong.join(", ") || "none"}) show what the market thinks apart from that risk.`;
  }
  if (outlook === "Healthy") {
    return `The score of ${score} rests on current market data. ${weak.length ? `It still scores 0 on ${weak.join(", ")}. ` : ""}A coin can lose most of its value quickly even when today's liquidity, attention and history look healthy, and none of these indicators measures the team, the product or token unlocks.`;
  }
  return `The score of ${score} may understate the coin: ${strong.length ? `it scores 100 on ${strong.join(", ")}, and ` : ""}indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. ${weak.length ? `Its weak points are ${weak.join(", ")}.` : ""}`.trim();
}

export function templateSelfChecks(ctx: Ctx): string[] {
  const out: string[] = [];
  if (ctx.mint) {
    out.push(`Open the mint on a block explorer (https://explorer.solana.com/address/${ctx.mint}) and confirm the mint and freeze authority yourself.`);
    out.push(`Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/${ctx.mint}) to see where liquidity sits and whether it is locked.`);
    out.push("Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure.");
  }
  if (ctx.coinId) out.push(`Read the CoinGecko page (https://www.coingecko.com/en/coins/${ctx.coinId}) for the token unlock schedule and supply details.`);
  return out.slice(0, 4);
}
