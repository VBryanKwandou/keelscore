# Backtest

Generated from `data/backtest-latest.json` (generatedAt 2026-12-07T16:17:09.821Z). Every number below is copied from that file.

## Headline

The rubric's historical sub-score did **not** predict 90-day forward returns in this sample. At both formation dates the rank correlation was negative (higher score, lower forward return), and at T-90d it was statistically significant. Plain 30-day momentum, the benchmark, was just as negative or more so, so the rubric does not add anything over momentum here. In this window, coins that had risen recently tended to fall afterwards (short-term reversal), which works against the D3a momentum indicator. An exploratory downside-risk test and a four-date robustness check (below) did not change this conclusion.

| Formation date | N | Rubric rho | Rubric p | Momentum rho | Momentum p | All coins mean / median forward return |
|---|---|---|---|---|---|---|
| 2026-06-10 (T-180d) | 163 | -0.1019 | 0.197 | -0.2695 | 0.0004 | 26.9% / 12.8% |
| 2026-09-08 (T-90d) | 172 | -0.4394 | 0.0001 | -0.4532 | 0.0001 | -21.8% / -30.4% |

## 2026-06-10 (T-180d), forward to 2026-09-08

SOL 30-day return before T: -32.7%. N = 163.

| Tercile | Rubric: n | score range | mean | median | share positive | Momentum: mean | median | share positive |
|---|---|---|---|---|---|---|---|---|
| low | 54 | 33.3 to 83.3 | 30.1% | 14.1% | 77.8% | 32.8% | 25.4% | 74.1% |
| mid | 55 | 83.3 to 83.3 | 19.1% | 12.1% | 69.1% | 28.1% | 20.5% | 76.4% |
| high | 54 | 83.3 to 100 | 31.6% | 12.1% | 68.5% | 19.8% | 1.7% | 64.8% |

Many coins share the same sub-score, so tercile boundaries fall inside a tie and are split by coin id; read the rubric terciles with that in mind. A p-value of 0.0001 is the smallest value 10,000 shuffles can give.

Sub-score distribution (score: count): 50: 8, 100: 30, 33.3: 2, 66.7: 43, 83.3: 80.

Excluded at this date (27): missing price at T or T-30d (1); price history starts after T-30d (cannot compute 30-day return) (26). The per-coin list is in the JSON file.

## 2026-09-08 (T-90d), forward to 2026-12-07

SOL 30-day return before T: 36.6%. N = 172.

| Tercile | Rubric: n | score range | mean | median | share positive | Momentum: mean | median | share positive |
|---|---|---|---|---|---|---|---|---|
| low | 57 | 0 to 66.7 | -3.4% | -10.4% | 31.6% | -0.5% | -5.7% | 35.1% |
| mid | 58 | 66.7 to 66.7 | -27.1% | -29.7% | 13.8% | -28.3% | -34.6% | 10.3% |
| high | 57 | 66.7 to 100 | -34.9% | -40.9% | 8.8% | -36.6% | -40.7% | 8.8% |

Many coins share the same sub-score, so tercile boundaries fall inside a tie and are split by coin id; read the rubric terciles with that in mind. A p-value of 0.0001 is the smallest value 10,000 shuffles can give.

Sub-score distribution (score: count): 0: 1, 50: 26, 100: 22, 16.7: 8, 33.3: 18, 66.7: 64, 83.3: 33.

Excluded at this date (18): missing price at T+90d (4); price history starts after T-30d (cannot compute 30-day return) (13); missing price at T or T-30d (1). The per-coin list is in the JSON file.

## Robustness: four formation dates (primary return test)

The same test on two earlier dates. The 2026-06-10 and 2026-09-08 rows are the headline results above.

| Formation date | N | Rubric rho | p | Momentum rho | p | Rubric tercile mean fwd return (low / mid / high) | Momentum tercile mean (low / mid / high) |
|---|---|---|---|---|---|---|---|
| 2025-12-07 | 139 | -0.1516 | 0.0757 | 0.3124 | 0.0005 | -14.1% / -27.5% / -28.7% | -31.3% / -28.4% / -10.7% |
| 2026-03-12 | 157 | -0.2242 | 0.003 | -0.1124 | 0.1646 | 16.7% / 35.7% / -0.3% | 59.4% / -2.2% / -4.4% |
| 2026-06-10 | 163 | -0.1019 | 0.197 | -0.2695 | 0.0004 | 30.1% / 19.1% / 31.6% | 32.8% / 28.1% / 19.8% |
| 2026-09-08 | 172 | -0.4394 | 0.0001 | -0.4532 | 0.0001 | -3.4% / -27.1% / -34.9% | -0.5% / -28.3% / -36.6% |

The rubric's rho is negative at all four dates (significant at 2026-03-12 and 2026-09-08). Momentum alone was positive at 2025-12-07 and negative at the other three dates, so neither signal is stable across windows.

## Exploratory: downside risk

**EXPLORATORY: chosen after the primary forward-return test failed. Not pre-registered; treat p-values as descriptive.**

Question: Does the sub-score relate to downside risk (token health/survival) over the next 90 days? Keelscore's claim is token health, so a useful score should at least go with smaller drawdowns and fewer collapses.

- Max drawdown: Minimum over days T+1..T+90 of price / running peak - 1, with the peak starting at price(T). 0 = never below a prior peak; -0.8 = an 80% drop from a peak.
- Collapse rate: Share of coins whose price fell to 30% of price(T) or lower on any day within T+1..T+90 (a fall of 70% or more from the formation price).
- Positive rho vs maxDrawdown90d means higher score went with shallower drawdowns (the direction the product would want).
- Same Spearman rank correlation and two-sided permutation test (10000 shuffles, seeded) as the primary test; same terciles; same thresholds.

| Formation date | N | Rubric rho vs max drawdown | p | Momentum rho vs max drawdown | p | Collapse rate, all coins | Rubric collapse rate (low / mid / high) | Momentum collapse rate (low / mid / high) |
|---|---|---|---|---|---|---|---|---|
| 2025-12-07 | 139 | -0.0318 | 0.7132 | 0.3873 | 0.0001 | 2.9% | 2.2% / 4.3% / 2.2% | 4.3% / 4.3% / 0.0% |
| 2026-03-12 | 157 | -0.3258 | 0.0001 | 0.103 | 0.2044 | 0.0% | 0.0% / 0.0% / 0.0% | 0.0% / 0.0% / 0.0% |
| 2026-06-10 | 163 | -0.1989 | 0.011 | 0.1731 | 0.0268 | 2.5% | 3.7% / 0.0% / 3.7% | 0.0% / 1.8% / 5.6% |
| 2026-09-08 | 172 | -0.4849 | 0.0001 | -0.3819 | 0.0001 | 3.5% | 1.8% / 3.5% / 5.3% | 1.8% / 1.7% / 7.0% |

| Formation date | Rubric median max drawdown (low / mid / high) | Momentum median max drawdown (low / mid / high) |
|---|---|---|
| 2025-12-07 | -46.5% / -45.3% / -49.9% | -54.8% / -46.5% / -26.1% |
| 2026-03-12 | -29.2% / -32.5% / -41.8% | -42.2% / -26.2% / -35.8% |
| 2026-06-10 | -23.1% / -25.3% / -28.3% | -29.7% / -23.8% / -17.7% |
| 2026-09-08 | -34.0% / -53.3% / -59.0% | -23.9% / -55.4% / -56.1% |

Result, stated plainly: **the downside test is also negative.** At every date the rubric's rho vs max drawdown is negative, meaning higher-scored coins had *deeper* drawdowns, not shallower ones (significant at 2026-03-12, 2026-06-10 and 2026-09-08). Momentum alone did better on this measure at three of four dates, which also says the rubric adds nothing over it. Collapses of 70% or more within 90 days were rare in this universe (0% to 3.5% of coins per date), too few to compare terciles meaningfully, and survivorship bias hides most real collapses because dead coins leave the category before today. This analysis was added after the primary test failed and was not tuned; no threshold was changed.

## Universe

CoinGecko category solana-ecosystem, top 250 by market cap as of generatedAt, minus coins in any CoinGecko category whose name contains Stablecoin, Wrapped or Bridged, minus coins whose name contains Wrapped/Bridged. Listed: 250; out of scope: 60; used: 190.

## Method

For each formation date T, compute a historical rubric sub-score per coin from CoinGecko /coins/{id}/market_chart (daily) using the same thresholds as the live rubric: D1b turnover = total_volume(T) / market_cap(T): 100 if 0.01-1.0, 50 if 0.002-0.01 or 1.0-3.0, else 0. D3a = coin 30-day return to T minus SOL 30-day return to T, in percentage points: 100 if > 0, 50 if -20 to 0, else 0. D3c = days of price history before T: 100 if >= 365, 50 if >= 90, else 0. Sub-score = mean of D1b, D3a, D3c (equal weights). Forward return = price(T+90d)/price(T) - 1 (for T = today-90d the end point is the latest daily price). D1a (pool liquidity), D1c (watchlist users), D2a-D2d (mint/freeze authority, holder concentration, GeckoTerminal score) and D3b (market cap / FDV) cannot be reconstructed for past dates from CoinGecko and are excluded from the backtest sub-score. Statistics: Spearman rank correlation (average ranks for ties) between score and forward return; two-sided permutation p-value with 10000 shuffles, seeded PRNG (mulberry32, seed 20261208); terciles by score with ties broken by coin id; share of coins with positive forward return per tercile. Benchmark: the same statistics with score = raw 30-day price momentum alone, to show whether the rubric adds anything over momentum.

Thresholds: lib/rubric.ts, the same thresholds the live rubric uses; not tuned to the backtest.

## How to rerun

```
npm run backtest
```

Needs Node 20 and `COINGECKO_API_KEY` in `.env.local`. Requests are throttled to at most 8 per second; raw responses are cached in `data/cache/` (gitignored), keyed by date, so a rerun on another day fetches fresh data and the numbers will change.

## Limitations

- Survivorship bias: the universe is today's category list; coins that died or were delisted before today are missing, which inflates forward returns of low-score coins that survived.
- Small N; two headline formation dates (four in the robustness check), each with a 90-day horizon, all within about one year of market history.
- Only 3 of the 10 rubric indicators are reconstructable historically; the live score uses 10, so this checks part of the rubric, not all of it.
- Daily CoinGecko data; volume and market cap figures are aggregated across venues and can contain errors.
- This is a sanity check of the rubric's market-derived indicators, not a trading strategy; no fees, slippage or position sizing are modelled. Not investment advice.

Data by CoinGecko (https://www.coingecko.com/en/api)
