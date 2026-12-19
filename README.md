# Keelscore

| Demo video (1:38) | Live app | Repo |
|---|---|---|
| https://x.com/nayrbryanGaming/status/2132023017970815481 | https://keelscore.vercel.app | https://github.com/VBryanKwandou/keelscore |

**Check the keel before you hold the coin.**

English · [Bahasa Indonesia](README.id.md)

Keelscore is a health and safety check for Solana tokens. Paste a coin name, a CoinGecko id or a Solana mint address. Three AI agents collect CoinGecko and Solana data and compare the coin with its category. Fixed code then scores ten checks (0, 50 or 100 each) into one rating: **Healthy**, **Caution** or **Risky**. Every number in the report links to the raw API response it came from. You can pin the report hash to Solana devnet with your own wallet, so anyone can later prove the rating was not edited.

Keelscore rates a token's current condition. It does **not** forecast price, and the project's own backtest, published in full, shows why it must not claim to.

**Live app:** https://keelscore.vercel.app


## 1. Quick start

```bash
git clone https://github.com/VBryanKwandou/keelscore.git
cd keelscore
npm ci
cp .env.example .env.local        # then put your CoinGecko API key in .env.local
npm run dev                       # http://localhost:3000
```

Open http://localhost:3000, type `bonk`, press **Analyze**.

**One click on Windows:** double-click `Keelscore.cmd`. It installs packages, creates `.env.local` from `.env.example` if it is missing, builds, starts the app and opens your browser.

**Launcher on any OS:**

```bash
node scripts/launch.mjs install   # npm ci + .env.local from .env.example
node scripts/launch.mjs start     # build if needed, serve on http://localhost:3000, open the browser
node scripts/launch.mjs test      # type-check + unit tests
node scripts/launch.mjs check     # one live analysis of BONK against the running app
```

**npm scripts**

| Script | What it does |
|---|---|
| `npm run dev` | Development server with hot reload on port 3000 |
| `npm run build` | Production build (`.next/`) |
| `npm start` | Serves the production build |
| `npm run type-check` | `tsc --noEmit` over the whole project (strict mode) |
| `npm test` | Runs every unit test in `tests/` with `tsx` (no network) |
| `npm run backtest` | Re-runs the backtest against CoinGecko and writes `data/backtest-latest.json` |

---

## 2. Configuration

All settings are environment variables, read from `.env.local` in development and from the host's settings in production. `.env.local` is git-ignored.

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `COINGECKO_API_KEY` | yes | none | CoinGecko Pro API key. Used only on the server, sent in the `x-cg-pro-api-key` header. Never sent to the browser and stripped from every endpoint path stored as evidence. |
| `GEMINI_API_KEY` | no | none | Runs the three agents on Gemini flash-lite models. |
| `GEMINI_MODEL` | no | `gemini-3.5-flash-lite` | First model the agents try. |
| `GROQ_API_KEY` | no | none | Second provider, used when every Gemini model fails (billing, quota, outage). With neither key the app takes the deterministic path and still produces a full report with the same scores. |
| `GROQ_MODEL` | no | `openai/gpt-oss-120b` | Model used on Groq. |
| `SOLANA_RPC_URL` | no | `https://api.mainnet-beta.solana.com` | Mainnet RPC for the read-only mint account check. A private RPC avoids public rate limits. |
| `NEXT_PUBLIC_SOLANA_DEVNET_RPC` | no | `https://api.devnet.solana.com` | Devnet RPC the browser uses to send and read the memo transaction. |

**Timeouts and limits built into the code**

| Setting | Value | Why |
|---|---|---|
| CoinGecko request timeout | 12 s | A slow endpoint must not hang the whole analysis |
| CoinGecko response cache | 60 s per URL | Repeated analyses of the same coin do not spend extra API credits |
| Agent time budget | 50 s | The serverless function limit is 60 s; after 50 s the pipeline finishes deterministically |
| `query` length | 1 to 100 characters | Rejects empty and abusive input |
| Category peers | up to 20 | Enough for a median, small enough to stay fast |

---

## 3. How CoinGecko API is used

CoinGecko is the main data source: **eight of the ten indicators** come from it, plus the category comparison, the coin search, the live example button and every input of the backtest. All calls go to the Pro API (`https://pro-api.coingecko.com/api/v3`) from the server, with the key in the `x-cg-pro-api-key` header.

| Endpoint | Used by | Indicators or purpose |
|---|---|---|
| `/search?query=` | A1 `search_coin` | Resolve a typed name to a coin id |
| `/coins/{id}` | A1 `get_coin` | Solana mint address, categories, D1b turnover (24h volume, market cap), D1c watchlist users, D3b market cap / FDV, out-of-scope check |
| `/coins/{id}/market_chart` (and `solana`) | A1 `get_market_chart`; backtest | D3a 30-day return minus SOL's, D3c days of price history; every backtest input |
| `/onchain/networks/solana/tokens/{mint}/info` | A1 `get_onchain_token` | D2c top-10 holder share, D2d GeckoTerminal `gt_score`, CoinGecko's mint and freeze authority (for the cross-check) |
| `/onchain/networks/solana/tokens/{mint}/pools` | A1 `get_pools` | D1a liquidity depth (sum of `reserve_in_usd`) |
| `/onchain/networks/solana/tokens/{mint}/top_holders` | A1 `get_top_holders` | Holder detail in the report |
| `/coins/markets?category=` and `/coins/categories/list` | A2 `get_category_peers`; backtest | Category peers (median market cap, median 30-day return, rank); backtest universe and the stablecoin and wrapped-asset exclusion |
| `/onchain/networks/solana/trending_pools` and `/new_pools` | `/api/example` | The "fresh memecoin" example button, picked live |

**Tokens without a CoinGecko coin page.** Many new Solana tokens have onchain data (pools, holders, `gt_score`) but no coin page yet. Keelscore then scores from onchain data only; the market checks that need a coin page score 0 with the reason "data not available". The MOONCAT and Trump Accounts runs in [section 20](docs/README-full.md#20-real-runs-on-12-december-2026) show this.

**Credit use.** A typical analysis makes 7 to 9 CoinGecko calls. Responses are cached for 60 seconds per URL.

---

## 4. How Solana is used

Solana is used in two places: as the **source of truth** for the two most important safety checks, and as a **public notary** for the report.

### Mainnet: read-only mint account check

```ts
connection.getParsedAccountInfo(new PublicKey(mint))  // jsonParsed
// -> data.parsed.info.mintAuthority, freezeAuthority, supply, decimals
```

- `mintAuthority === null` means no one can create new tokens: D2a scores 100. An authority moved to the "burn" address (`1111…1111`) counts as revoked too (PONKE in section 20).
- `freezeAuthority === null` means no one can freeze holders' accounts: D2b scores 100.
- Any other value scores 0 and triggers the **knockout**: the rating is Risky whatever the score.
- CoinGecko's onchain token info also reports both authorities. Keelscore compares the two and shows the result under **cross-checks**. When they disagree, the chain wins.

### Devnet: notarise the report

After an analysis, the user can record the report hash on Solana devnet with **their own browser wallet**. There is no server wallet and the app never requests an airdrop. The wallet signs one transaction with one instruction to the SPL Memo program (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`):

```
keelscore:v1:<coinId or mint>:<score>:<outlook>:<sha256 hash>
```

Supported wallets (detected from the injected provider): Phantom, Solflare, Backpack, Coinbase Wallet, Trust Wallet, and any wallet that injects the standard Solana provider. The fee is a fraction of a cent of devnet SOL.

`/verify` reads that transaction from devnet, extracts the memo, recomputes the hash from the downloaded report JSON in the browser and shows whether they match. See [section 17](docs/README-full.md#17-record-and-verify-on-solana-devnet-step-by-step).

---

## 5. The rubric and the formulas

| Id | Dimension | Check | 100 | 50 | 0 | Source |
|---|---|---|---|---|---|---|
| D1a | Market | Liquidity depth: sum of `reserve_in_usd` over the token's Solana pools | ≥ $1,000,000 | ≥ $100,000 | below | CoinGecko onchain pools |
| D1b | Market | Turnover = 24h volume / market cap | 0.01 to 1.0 | 0.002 to 0.01, or 1.0 to 3.0 | otherwise (dead, or likely wash trading) | CoinGecko coin |
| D1c | Market | Investor attention: `watchlist_portfolio_users` | ≥ 100,000 | ≥ 10,000 | below | CoinGecko coin |
| D2a | Onchain safety | Mint authority revoked | null | (none) | set: **knockout** | Solana RPC |
| D2b | Onchain safety | Freeze authority revoked | null | (none) | set: **knockout** | Solana RPC |
| D2c | Onchain safety | Top-10 holder share | ≤ 30% | ≤ 50% | above 50% | CoinGecko onchain token info |
| D2d | Onchain safety | GeckoTerminal trust score `gt_score` | ≥ 70 | ≥ 40 | below | CoinGecko onchain token info |
| D3a | Performance | 30-day return minus SOL's 30-day return | > 0 | −20 pp to 0 | below −20 pp | CoinGecko market chart |
| D3b | Tokenomics | Market cap / FDV (dilution overhang) | ≥ 0.8 | ≥ 0.5 | below | CoinGecko coin |
| D3c | Resilience | Days of price history | ≥ 365 | ≥ 90 | below | CoinGecko market chart |

A value that is not available scores **0** with the reason "data not available". Missing data never helps a coin.

**Formulas**

```
turnover          = total_volume_usd / market_cap_usd
liquidity depth   = Σ reserve_in_usd over the token's Solana pools
D3a (pp)          = (P_t / P_{t-30d} − 1)·100 − (SOL_t / SOL_{t-30d} − 1)·100
market cap / FDV  = market_cap_usd / fully_diluted_valuation_usd
days of history   = (last price timestamp − first price timestamp) / 86,400,000 ms

S        = (1/10) · Σ score_i                    (Simple Additive Weighting, equal weights, one decimal)
knockout = (score_D2a = 0) or (score_D2b = 0)

outlook  = Risky     if knockout
         = Healthy   if S ≥ 70
         = Caution   if 40 ≤ S < 70
         = Risky     if S < 40
```

**Out of scope.** Coins in a "Stablecoins" category, and wrapped or bridged assets (a category name contains "Wrapped" or "Bridged"), are not scored; the report returns `outOfScope` with the reason. A stablecoin's health is about its reserves, not about these checks.

**Why these thresholds.** They are the project's own published rules, chosen to be simple round numbers a holder can remember. They are not taken from the cited papers; the papers explain why each indicator matters. The backtest is the check on them, and it is published even though it does not flatter them.

---

## 6. Backtest limits: the score does not forecast price

**Question.** Does a higher Keelscore predict a higher return over the next 90 days?

**Answer.** No. The app says so on `/proof`, and this README says so here.

**Method**

- Universe: CoinGecko `solana-ecosystem` category, top 250 by market cap, 190 after removing stablecoins and wrapped or bridged assets.
- Only 3 of the 10 indicators can be rebuilt for past dates from CoinGecko history: D1b turnover, D3a 30-day return minus SOL's, D3c days of history. The sub-score is their mean.
- Statistic: Spearman rank correlation (rho) between the sub-score at the formation date and the 90-day forward return; p-values from a permutation test with 10,000 shuffles, fixed seed 20261208.
- Baseline: 30-day momentum alone.
- The primary dates were fixed before the run. The drawdown test was added afterwards and is labelled exploratory.

**Primary test: sub-score vs 90-day forward return**

| Formation date | N | rho (rubric) | p | rho (30-day momentum alone) | p |
|---|---|---|---|---|---|
| 2026-06-10 | 163 | −0.1019 | 0.197 | −0.2695 | 0.0004 |
| 2026-09-08 | 172 | −0.4394 | 0.0001 | −0.4532 | 0.0001 |

**Robustness (two more dates):** 2025-12-07 rho −0.1516 (p 0.0757); 2026-03-12 rho −0.2242 (p 0.003). Negative at all four dates.

**Exploratory: sub-score vs 90-day maximum drawdown**

| Formation date | N | rho (rubric) | p | rho (momentum) | p |
|---|---|---|---|---|---|
| 2025-12-07 | 139 | −0.0318 | 0.7132 | 0.3873 | 0.0001 |
| 2026-03-12 | 157 | −0.3258 | 0.0001 | 0.103 | 0.2044 |
| 2026-06-10 | 163 | −0.1989 | 0.011 | 0.1731 | 0.0268 |
| 2026-09-08 | 172 | −0.4849 | 0.0001 | −0.3819 | 0.0001 |

**What this means.** The market-derived part of the score does not predict price, and coins with higher market sub-scores even had deeper drawdowns in this sample. That is why Keelscore is framed as a **health and safety** rating, not a price signal. The safety checks behind the knockout (authorities, holder concentration, trust score) cannot be rebuilt for past dates from CoinGecko data, so they are untested here; they rest on what the chain says today.

**Limits.** Survivorship bias (dead coins leave the category), four formation dates, a 90-day horizon, 3 of 10 indicators. Rerun with `npm run backtest`; full numbers in [docs/04-backtest.md](docs/04-backtest.md) and `/api/backtest`.

---

## 7. Autonomous watcher

Nobody has to paste a mint. Every 6 hours GitHub Actions (`.github/workflows/watch.yml`) runs `scripts/watch.mjs`. It sends each coin in `watch/watchlist.json` through the same `/api/analyze`: the same three agents, the same code scoring, the same number gate. It then compares the result with `watch/state.json`.

- A brief is written only when a rating changes or a mint/freeze knockout appears. The brief carries the reasons, the evidence ids and the agent sentences the number gate rejected.
- Every run, quiet ones included, is appended to `watch/runs.jsonl` and committed, so the history can be audited.
- If the agents stop (no model answers) or come back, the watcher writes a health brief with the reason. The ratings still hold, because code computes every score.
- A failed analysis is logged as an error; the previous state is kept and no number is guessed.
- Optional delivery to Discord (`DISCORD_WEBHOOK_URL`) or Telegram (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) through repo secrets.
- https://keelscore.vercel.app/watch shows the last run and the latest brief, read straight from the files in the repo.

Run it yourself: `node scripts/watch.mjs` (uses the live app; set `KEELSCORE_URL` to point elsewhere).

## 8. Attribution

Data powered by CoinGecko API (theme-aware official dark/light logo linked to https://www.coingecko.com/en/api) and on-chain data provided by GeckoTerminal (linked to https://www.geckoterminal.com) in the hero, the report header and the footer. Mint and freeze authority reads come from Solana RPC, not CoinGecko.

## 9. Screenshots

| Home | Report | Mobile | Knockout |
|---|---|---|---|
| ![Home](docs/screenshots/home-light.png) | ![Report](docs/screenshots/report.png) | ![Mobile](docs/screenshots/mobile.png) | ![Knockout](docs/screenshots/report-knockout.png) |

## 10. Built during the hackathon

All of Keelscore was built from December 2026 for the AI Agents track; it is not an older project. The commit history is in this repo.

## 11. Full documentation

The HTTP API reference, the report field by field, how the agents work, the number gate, the hash, devnet steps, the scientific basis, tests and the raw API response appendix are in [docs/README-full.md](docs/README-full.md). Other documents: [docs/](docs/).
