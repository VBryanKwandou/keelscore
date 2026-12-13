# Rubric

Each indicator scores 0, 50 or 100. Thresholds are fixed in code (`lib/rubric.ts`). A value that is not available scores 0 with the reason "data not available".

| id | Dimension | Indicator | 100 | 50 | 0 | Data source |
|---|---|---|---|---|---|---|
| D1a | Market | Liquidity depth: sum of `reserve_in_usd` over the token's Solana pools | >= $1,000,000 | >= $100,000 | below | CoinGecko onchain pools |
| D1b | Market | Turnover = 24h volume / market cap | 0.01 to 1.0 | 0.002 to 0.01, or 1.0 to 3.0 | otherwise (dead, or likely wash trading) | CoinGecko coin market_data |
| D1c | Market | Investor attention: `watchlist_portfolio_users` | >= 100,000 | >= 10,000 | below | CoinGecko coin |
| D2a | Onchain safety | Mint authority revoked | null | none | set: knockout | Solana RPC |
| D2b | Onchain safety | Freeze authority revoked | null | none | set: knockout | Solana RPC |
| D2c | Onchain safety | Top-10 holder share | <= 30% | <= 50% | > 50% | CoinGecko onchain token info |
| D2d | Onchain safety | GeckoTerminal trust score `gt_score` | >= 70 | >= 40 | below | CoinGecko onchain token info |
| D3a | Performance | 30-day return minus SOL 30-day return | > 0 | -20 pp to 0 | < -20 pp | CoinGecko market_chart |
| D3b | Tokenomics | Market cap / FDV (dilution overhang) | >= 0.8 | >= 0.5 | below | CoinGecko coin market_data |
| D3c | Resilience | Days of price history | >= 365 | >= 90 | below | CoinGecko market_chart |

## Score

S = Simple Additive Weighting with equal weights = mean of the 10 indicator scores, 0 to 100, one decimal.

## Knockout rule

If D2a or D2b scores 0 (mint or freeze authority still set, read from Solana RPC), the rating is **Risky** whatever S is. A live mint authority lets the issuer create new tokens; a live freeze authority lets it freeze holders' accounts.

## Classes

| Condition | Outlook |
|---|---|
| Knockout | Risky |
| S >= 70 | Healthy |
| 40 <= S < 70 | Caution |
| S < 40 | Risky |

## Out of scope

Coins in a "Stablecoins" category, and wrapped or bridged assets (a category name contains "Wrapped" or "Bridged"), are not scored. The report returns `outOfScope` with the reason.

The thresholds are the author's own published rules, not values taken from a paper. The backtest ([04-backtest.md](04-backtest.md)) is the check on them.
