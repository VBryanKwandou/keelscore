# Keelscore: full documentation

Short version for judges: [README.md](../README.md).

| Demo video (1:39) | Live app | Repo |
|---|---|---|
| https://x.com/nayrbryanGaming/status/2132023017970815481 | https://keelscore.vercel.app | https://github.com/VBryanKwandou/keelscore |

**Check the keel before you hold the coin.**

English · [Bahasa Indonesia](README-full.id.md)

Keelscore is a health and safety check for Solana tokens. Paste a coin name, a CoinGecko id or a Solana mint address. Three AI agents collect CoinGecko and Solana data and compare the coin with its category. Fixed code then scores ten checks (0, 50 or 100 each) into one rating: **Healthy**, **Caution** or **Risky**. Every number in the report links to the raw API response it came from. You can pin the report hash to Solana devnet with your own wallet, so anyone can later prove the rating was not edited.

Keelscore rates a token's current condition. It does **not** forecast price, and the project's own backtest, published in full, shows why it must not claim to.

**Live app:** https://keelscore.vercel.app

![Keelscore home, light theme](screenshots/home-light.png)

---

## Contents

1. [Why it exists](#1-why-it-exists)
2. [What you get in 30 seconds](#2-what-you-get-in-30-seconds)
3. [Two real examples side by side](#3-two-real-examples-side-by-side)
4. [Quick start](#4-quick-start)
5. [Setup by operating system](#5-setup-by-operating-system)
6. [Configuration](#6-configuration)
7. [Pages](#7-pages)
8. [HTTP API reference](#8-http-api-reference)
9. [The report, field by field](#9-the-report-field-by-field)
10. [How CoinGecko API is used](#10-how-coingecko-api-is-used)
11. [How Solana is used](#11-how-solana-is-used)
12. [How the agents work](#12-how-the-agents-work)
13. [The rubric and the formulas](#13-the-rubric-and-the-formulas)
14. [Worked example: computing a score by hand](#14-worked-example-computing-a-score-by-hand)
15. [The number gate](#15-the-number-gate)
16. [The report hash](#16-the-report-hash)
17. [Record and verify on Solana devnet, step by step](#17-record-and-verify-on-solana-devnet-step-by-step)
18. [Scientific basis](#18-scientific-basis)
19. [Proof: the backtest and its honest result](#19-proof-the-backtest-and-its-honest-result)
20. [Real runs on 12 December 2026](#20-real-runs-on-12-december-2026)
21. [Languages, themes and accessibility](#21-languages-themes-and-accessibility)
22. [Tests](#22-tests)
23. [Project layout](#23-project-layout)
24. [Deploying](#24-deploying)
25. [Troubleshooting](#25-troubleshooting)
26. [FAQ](#26-faq)
27. [Security and privacy](#27-security-and-privacy)
28. [Limitations and risks](#28-limitations-and-risks)
29. [Changelog](#29-changelog)
30. [Attribution, licences and credits](#30-attribution-licences-and-credits)
31. [Appendix: complete real API responses](#31-appendix-complete-real-api-responses)

---

## 1. Why it exists

Most people who buy a Solana token never look at the few facts that decide whether they can be hurt by it:

- **Can someone still print more of it?** If the token's *mint authority* is still set, whoever holds that key can create new supply at any moment and dilute every holder.
- **Can someone freeze my tokens?** If the *freeze authority* is still set, that key can freeze any holder's token account, so the holder cannot sell.
- **Do a few wallets own most of it?** If ten addresses hold most of the supply, a handful of sellers can crash the price.
- **Is there enough liquidity to get out?** Thin pools mean a sell order moves the price hard.
- **Is the volume real?** Volume far above market cap is a common sign of wash trading.

These facts are public. They sit in CoinGecko's market and onchain data and in the token's mint account on Solana. They are just scattered across several APIs and explorers, and they take time and know-how to read.

Solidus Labs' 2025 Rug Pull Report estimated that about 98.7% of tokens launched on Pump.fun and 93% of Raydium pools showed pump-and-dump or rug-pull traits ([report](https://www.soliduslabs.com/reports/solana-rug-pulls-pump-dumps-crypto-compliance); Pump.fun disputes the figure). Whatever the exact number, the warning signs are readable before you buy. Keelscore reads them for you in about ten seconds and shows its evidence, so you do not have to trust it.

**Who it is for**

| Person | What they do with Keelscore |
|---|---|
| A retail holder about to buy a memecoin | Pastes the mint address from a chat or a DEX, sees Risky with "mint authority still set", does not buy |
| A long-term holder | Re-checks a coin they already own; sees whether liquidity or holder concentration changed |
| A community moderator | Records the report hash on devnet and posts the transaction, so the group can verify the rating later |
| A researcher or reviewer | Reads the rubric, the citations and the backtest; reruns the backtest with `npm run backtest` |

---

## 2. What you get in 30 seconds

1. Type `bonk` (or `jupiter-exchange-solana`, or any Solana mint address) and press **Analyze**.
2. The page shows the three agent steps while the server works (typically 2 to 14 seconds; see [section 20](#20-real-runs-on-12-december-2026)).
3. The report shows:
   - the **rating** (Healthy, Caution or Risky) and the **score** from 0 to 100;
   - a red **knockout** line if a mint or freeze authority is still set;
   - a table of **ten indicators**, each with its value, the exact rule, the score and evidence links (`E1`, `E2`, ..., `E-calc`);
   - **findings** that compare the coin with its CoinGecko category peers;
   - the **strongest case against** the rating, written on purpose;
   - **checks you can do yourself** on an explorer;
   - **cross-checks** between CoinGecko's authority fields and Solana RPC;
   - sentences **rejected by the number gate**, shown openly;
   - the full **agent trace** (every tool call, duration and gate decision);
   - the **report hash** and buttons to download the JSON and record it on devnet.
4. Click any evidence link to open a drawer with the raw JSON of that API response, the endpoint path and the fetch time.

---

## 3. Two real examples side by side

Both reports below were produced by the same code in the same minute on 12 December 2026, from the same CoinGecko API.

| | Bonk (`bonk`) | AI Frontier (`58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ`) |
|---|---|---|
| Rating | **Healthy** | **Risky** |
| Score | 80.0 | 30.0 |
| Mint authority (Solana RPC) | revoked | **set** (`Gvu8…fZSk`): knockout |
| Freeze authority (Solana RPC) | revoked | revoked |
| Liquidity depth | about $656K | about $121K |
| 24h volume / market cap | 0.06 | 13.6 (likely wash trading) |
| Watchlist users | about 210,000 | 12 |
| Top-10 holder share | 40% | 72% |
| Days of price history | 1,445 | 21 |

The decisive fact for AI Frontier is not on any price chart. It is one field in the token's mint account on Solana: the mint authority is still live, so whoever holds that key can print more tokens at any time. Keelscore reads that field directly from Solana RPC and makes it a knockout: whatever the other nine checks say, the rating is Risky.

---

## 4. Quick start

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

## 5. Setup by operating system

You need **Node.js 18 or newer** (20 LTS recommended) and a **CoinGecko API key** with Pro API access. Nothing else: no database, no Docker, no Solana CLI.

### Windows 10 / 11

1. Install Node.js LTS from https://nodejs.org (tick "Add to PATH").
2. Download or clone the repository.
3. Double-click `Keelscore.cmd`. The first run takes one to three minutes (install and build).
4. The launcher creates `.env.local` from `.env.example` and warns if the CoinGecko key is missing. Open `.env.local` in any editor, paste your key after `COINGECKO_API_KEY=`, save, and run `Keelscore.cmd` again. It serves http://localhost:3000 and opens your browser.

PowerShell alternative:

```powershell
git clone https://github.com/VBryanKwandou/keelscore.git
cd keelscore
npm ci
Copy-Item .env.example .env.local
notepad .env.local
npm run build; if ($?) { npm start }
```

### macOS

```bash
brew install node@20           # or use the installer from nodejs.org
git clone https://github.com/VBryanKwandou/keelscore.git && cd keelscore
npm ci && cp .env.example .env.local && open -e .env.local
npm run build && npm start
```

### Linux (Debian / Ubuntu)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git
git clone https://github.com/VBryanKwandou/keelscore.git && cd keelscore
npm ci && cp .env.example .env.local && nano .env.local
npm run build && npm start
```

### Check that it works

```bash
curl -s -X POST http://localhost:3000/api/analyze \
  -H "content-type: application/json" \
  -d '{"query":"bonk"}' | head -c 400
```

You should see JSON starting with `{"version":"keelscore/v1", ...`.

---

## 6. Configuration

All settings are environment variables, read from `.env.local` in development and from the host's settings in production. `.env.local` is git-ignored.

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `COINGECKO_API_KEY` | yes | none | CoinGecko Pro API key. Used only on the server, sent in the `x-cg-pro-api-key` header. Never sent to the browser and stripped from every endpoint path stored as evidence. |
| `GEMINI_API_KEY` | no | none | Runs the three agents. Without it the app takes the deterministic path and still produces a full report with the same scores. |
| `GEMINI_MODEL` | no | `gemini-3.5-flash` | Model used by the agents. |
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

## 7. Pages

| Path | What it shows |
|---|---|
| `/` | Hero with the search box, three example buttons (`bonk`, `jupiter-exchange-solana`, and a fresh memecoin picked live from CoinGecko trending and new pools), a sample report card, the agent pipeline, and an interactive rubric simulator that runs the real scoring functions in your browser |
| `/analyze?q=<query>` | Runs an analysis and shows the full report (without `q`, the page shows the search box and examples): rating, score, knockout, indicators, evidence drawer, findings, counter-argument, self-checks, cross-checks, rejected sentences, agent trace, hash, download and record buttons |
| `/method` | The full rubric with thresholds, units and the citation behind each indicator; the scoring formula; the knockout rule; the out-of-scope rule |
| `/proof` | The backtest: the primary test, the robustness check and the exploratory drawdown test, with every rho, p-value and N, read live from `/api/backtest` |
| `/verify` | Paste a devnet transaction signature and choose the downloaded report JSON; the page reads the memo from devnet and recomputes the hash in your browser |

A shared link can carry `?lang=<code>` (for example `/?lang=ja`) to open the page in a given language.

---

## 8. HTTP API reference

All routes are Next.js route handlers in `app/api/`. They return JSON. None of them require authentication; the CoinGecko key stays on the server.

### `POST /api/analyze`

Runs one full analysis.

**Request**

```http
POST /api/analyze
content-type: application/json

{ "query": "bonk" }
```

`query` is a coin name, a CoinGecko coin id or a Solana mint address (base58, 32 to 44 characters), 1 to 100 characters after trimming.

**Responses**

| Status | Body | When |
|---|---|---|
| 200 | A `Report` object (see [section 9](#9-the-report-field-by-field)) | Analysis finished, in any mode |
| 400 | `{ "error": "Body must be JSON: { \"query\": string }" }` | Body is not JSON |
| 400 | `{ "error": "query must be 1 to 100 characters" }` | Empty or too long |
| 404 | `{ "error": "<reason>" }` | No CoinGecko coin and no Solana mint matches the query |
| 500 | `{ "error": "Analysis failed: <message>" }` | Unexpected failure (for example CoinGecko down) |

The route runs on the Node.js runtime with `maxDuration = 60` seconds and is never cached (`dynamic = "force-dynamic"`).

**Example (shortened; the complete response is in the [appendix](#31-appendix-complete-real-api-responses))**

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": ["A1", "A2", "A3"],
  "query": "bonk",
  "asOf": "2026-12-12T14:52:48.950Z",
  "coin": {
    "coinId": "bonk",
    "mint": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    "name": "Bonk",
    "symbol": "BONK",
    "priceUsd": 0.0000019,
    "marketCapUsd": 166980893
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 660933.7169,
      "display": "$660.93K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": ["E6", "E-calc"],
      "available": true,
      "reason": "Liquidity depth is $660.93K, meeting the threshold for a score of 50 ..."
    }
  ],
  "score": 80,
  "outlook": "Healthy",
  "knockout": false,
  "hash": "d756f7de797af00388d8e1ed9040b1e82927920d1a0d1bf4a275b7567198f84d",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash"
}
```

### `GET /api/example`

Picks one live Solana token from CoinGecko's onchain trending pools and new pools, for the "fresh memecoin" example button.

```json
{ "mint": "<base58 mint>", "symbol": "BEAT", "name": "...", "attribution": "Powered by CoinGecko API" }
```

Returns 404 `{ "error": "no trending Solana token available right now" }` when nothing suitable is found.

### `GET /api/backtest`

Returns `data/backtest-latest.json` as written by `npm run backtest`: `generatedAt`, `method`, `universe`, `thresholdsSource`, `results`, `robustness`, `exploratory`, `limitations`, `attribution`. Returns 404 if the file is missing.

### `GET /api/version`

```json
{ "commit": "<git sha or \"local\">", "builtAt": "<build time or \"local\">" }
```

Useful to confirm which build a deployment is serving.

### Calling the API from code

```ts
const res = await fetch("http://localhost:3000/api/analyze", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ query: "jupiter-exchange-solana" }),
});
if (!res.ok) throw new Error((await res.json()).error);
const report = await res.json();
console.log(report.coin.name, report.outlook, report.score);
for (const i of report.indicators) console.log(i.id, i.display, i.score);
```

```python
import requests
r = requests.post("http://localhost:3000/api/analyze", json={"query": "bonk"}, timeout=70)
r.raise_for_status()
rep = r.json()
print(rep["coin"]["name"], rep["outlook"], rep["score"])
```

---

## 9. The report, field by field

Types live in `lib/types.ts`.

| Field | Type | Meaning |
|---|---|---|
| `version` | `"keelscore/v1"` | Report format version; part of the hash |
| `mode` | `"agentic" \| "partial" \| "deterministic"` | `agentic`: all agents ran on Gemini. `partial`: some agents ran, code finished the rest. `deterministic`: no agent ran (no key, error or time budget) |
| `agentsRun` | `string[]` | Which of `A1`, `A2`, `A3` actually ran on the model |
| `query` | `string` | The text the user typed |
| `asOf` | ISO time | When the analysis started; part of the hash |
| `coin` | object | `coinId`, `mint`, `name`, `symbol`, `image`, `categories`, `priceUsd`, `marketCapUsd` |
| `indicators` | `Indicator[10]` | One row per check: `id`, `dimension`, `name`, `value`, `display`, `score` (0, 50, 100), `rule`, `evidenceIds`, `available`, `reason` |
| `score` | number | Mean of the ten scores, one decimal |
| `outlook` | `"Healthy" \| "Caution" \| "Risky"` | The rating |
| `knockout` | boolean | `true` if D2a or D2b scored 0 |
| `findings` | `{ text, evidenceIds }[]` | Category comparison written by A2, after the number gate |
| `counterArgument` | string | The strongest case against the rating, written by A3 |
| `selfChecks` | `string[]` | Up to four checks the user can do on an explorer |
| `rejected` | `{ agent, text, reason }[]` | Sentences the number gate dropped, shown in the UI |
| `crossChecks` | `{ name, ok, detail }[]` | CoinGecko vs Solana RPC for mint and freeze authority |
| `evidence` | `Evidence[]` | Every raw response: `id`, `source` (`coingecko` or `solana-rpc`), `endpoint` (key stripped), `fetchedAt`, `data` |
| `trace` | `TraceStep[]` | Every tool call, gate decision and forced step with `agent`, `kind`, `name`, `detail`, `evidenceId`, `ok`, `ms` |
| `hash` | hex string | SHA-256 of the canonical scored subset (see [section 16](#16-the-report-hash)) |
| `attribution` | string | `"Powered by CoinGecko API"` |
| `model` | string | Model name when agents ran |
| `durationMs` | number | Server time for the whole analysis |

**Evidence ids.** `E1`, `E2`, ... are numbered in the order the responses arrived. `E-calc` holds values computed by code from other evidence (for example the turnover ratio, the sum of pool reserves, the 30-day return minus SOL's), so even derived numbers have a source.

---

## 10. How CoinGecko API is used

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

**Tokens without a CoinGecko coin page.** Many new Solana tokens have onchain data (pools, holders, `gt_score`) but no coin page yet. Keelscore then scores from onchain data only; the market checks that need a coin page score 0 with the reason "data not available". The MOONCAT and Trump Accounts runs in [section 20](#20-real-runs-on-12-december-2026) show this.

**Credit use.** A typical analysis makes 7 to 9 CoinGecko calls. Responses are cached for 60 seconds per URL.

---

## 11. How Solana is used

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

`/verify` reads that transaction from devnet, extracts the memo, recomputes the hash from the downloaded report JSON in the browser and shows whether they match. See [section 17](#17-record-and-verify-on-solana-devnet-step-by-step).

---

## 12. How the agents work

```
query
  -> A1 Data agent        (chooses among 7 CoinGecko and Solana RPC tools)
  -> input gate           (code: all 10 inputs present? fetch what is missing)
  -> code scoring         (fixed thresholds, no model involved)
  -> A2 Research agent    (category peers, 3 to 6 findings with evidence ids)
  -> A3 Explain agent     (one reason per check, counter-argument, self-checks)
  -> number gate          (drop any sentence whose numbers are not in the cited evidence)
  -> report + SHA-256 hash
```

**A1 Data agent.** Tools: `search_coin`, `get_coin`, `get_market_chart`, `get_onchain_token`, `get_pools`, `get_top_holders`, `read_solana_mint`. The model decides which tools to call and in which order, in a ReAct loop (reason, call a tool, read the result) using Gemini function calling. Every tool result becomes a numbered evidence record.

**Input gate.** Code checks that all ten inputs exist in the evidence store or were recorded as unavailable after a real call. If something is missing the agent is asked once more; after that, code fetches the rest itself and the trace records a "forced step". The agent cannot skip a check to make a coin look better.

**Scoring.** Code turns the inputs into 0, 50 or 100 with the thresholds in `lib/rubric.ts`, then takes the equal-weight mean. No language model touches this step. Same data in, same score out.

**A2 Research agent.** Tool: `get_category_peers`. Compares the coin with up to 20 peers from its main CoinGecko category (median market cap, median 30-day return, the coin's rank) and writes 3 to 6 findings, each citing evidence ids.

**A3 Explain agent.** Receives the scores read-only. Writes one reason per indicator, the strongest case against the rating, and up to four checks the user can do. It cannot change a score: code overwrites any score it emits.

**Number gate.** See [section 15](#15-the-number-gate).

**Deterministic fallback.** Without `GEMINI_API_KEY`, when Gemini fails, or when the 50-second budget runs out, the same pipeline finishes in code and fills reasons from templates. The report says `mode: "deterministic"` or `"partial"` and lists `agentsRun`. Scores are identical in every mode, because code computes them in every mode.

---

## 13. The rubric and the formulas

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

## 14. Worked example: computing a score by hand

Bonk, 12 December 2026 (complete response in the appendix):

| Id | Value | Rule that applies | Score |
|---|---|---|---|
| D1a | $660.93K | ≥ $100,000 but below $1,000,000 | 50 |
| D1b | 0.0580 | inside 0.01 to 1.0 | 100 |
| D1c | 209,892 | ≥ 100,000 | 100 |
| D2a | revoked | null | 100 |
| D2b | revoked | null | 100 |
| D2c | 40.38% | ≤ 50% but above 30% | 50 |
| D2d | 54.5 | ≥ 40 but below 70 | 50 |
| D3a | −0.4 pp | between −20 pp and 0 | 50 |
| D3b | 1.00 | ≥ 0.8 | 100 |
| D3c | 1,445 days | ≥ 365 | 100 |

S = (50 + 100 + 100 + 100 + 100 + 50 + 50 + 50 + 100 + 100) / 10 = 800 / 10 = **80.0**. No knockout. 80.0 ≥ 70, so the rating is **Healthy**.

AI Frontier: D2a is set, so the knockout applies. Its score of 35.0 (30.0 in the video run a few hours later) would have been Risky anyway, but the knockout makes it Risky even if every other check had scored 100.

---

## 15. The number gate

Language models invent numbers. Keelscore does not let an invented number reach the user.

1. After A2 and A3 write their text, code extracts every number in each sentence (money, percentages, `k`/`M`/`B` suffixes, words such as "million").
2. It ignores identifiers that only look like numbers: evidence ids (`E3`), indicator ids (`D2a`), dates, Solana addresses, "top 10", "A1".
3. Each remaining number must match a value in the evidence that sentence cites, or a value code stored in `E-calc`, after rounding to the precision written (so "$660.93K" matches 660,933.7169).
4. A sentence that fails is **dropped**, and it is listed in the report under "Rejected by the number gate" with the reason. Nothing is hidden.

Example from a real run (AI Frontier): an agent wrote that "the revoked freeze authority ... administrative risk is partially mitigated". The gate rejected the sentence because it cited no evidence for its number, and the report shows the rejection.

Code: `lib/engine/gate.ts`. Tests: `tests/gate.test.ts`.

After the gate, `lib/engine/format.ts` tidies number formatting (for example long raw decimals) without changing any value.

---

## 16. The report hash

```
hash = SHA-256( canonicalJson({
  version, coinId, mint, asOf,
  indicators: [{ id, score, value }, ...],
  score, outlook
}) )
```

`canonicalJson` sorts object keys and drops `undefined` values, so the same report always gives the same string. It uses Web Crypto, so `lib/hash.ts` runs identically on the server and in the browser. The hash covers everything that decides the rating; it does not cover the wording of findings or reasons.

To check a hash yourself in a browser console:

```js
const r = await (await fetch("report.json")).json();   // the file you downloaded
const canon = (v) => v === null || typeof v !== "object" ? JSON.stringify(v ?? null)
  : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
  : "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
const subset = { version: r.version, coinId: r.coin.coinId, mint: r.coin.mint, asOf: r.asOf,
  indicators: r.indicators.map(i => ({ id: i.id, score: i.score, value: i.value })), score: r.score, outlook: r.outlook };
const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canon(subset)));
console.log([...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""), r.hash);
```

---

## 17. Record and verify on Solana devnet, step by step

**Record**

1. Install a Solana wallet extension (Phantom, Solflare, Backpack, Coinbase Wallet or Trust Wallet) and switch it to **devnet** (in Phantom: Settings → Developer settings → Testnet mode → Solana devnet).
2. Make sure the wallet holds a little devnet SOL. One memo transaction costs 5,000 lamports (0.000005 SOL).
3. Run an analysis. In the report, click **Download report JSON** and keep the file.
4. Click **Record on Solana devnet**, choose your wallet, approve the connection and the transaction.
5. The page shows the transaction signature and a link to Solana Explorer (devnet). The memo reads `keelscore:v1:<id>:<score>:<outlook>:<hash>`.

**Verify (anyone can do this)**

1. Open `/verify`.
2. Paste the transaction signature and choose the report JSON file.
3. Press **Verify**. The page reads the memo from devnet, recomputes the hash from the file in your browser and compares:
   - **Match**: the report is exactly the one recorded at that time.
   - **Mismatch**: the file was changed after recording, or it belongs to another transaction.

**Command line (for developers)**

`scripts/record-devnet.ts` runs the same flow from a terminal with a local devnet keypair file: it calls `/api/analyze`, checks the hash, saves the report, sends the memo, reads it back and compares.

```bash
npx tsx scripts/record-devnet.ts --query bonk --keypair ~/.config/solana/devnet.json --api http://localhost:3000 --out report-bonk.json
```

It never requests an airdrop; fund the keypair yourself.

---

## 18. Scientific basis

Each indicator is motivated by published research. Citations were checked on 2026-12-08 against Crossref, arXiv, USENIX and the Solana Program Library documentation. Full text: [docs/02-scientific-basis.md](02-scientific-basis.md).

| Indicator | Reference | What it supports |
|---|---|---|
| D1a liquidity | Amihud, Y. (2002). Illiquidity and stock returns. *Journal of Financial Markets*, 5(1), 31–56. doi:10.1016/S1386-4181(01)00024-6 | Illiquid assets carry more risk; pool reserves measure how much can be traded without moving the price |
| D1b turnover | Cong, L. W., Li, X., Tang, K., & Yang, Y. (2023). Crypto Wash Trading. *Management Science*, 69(11), 6427–6454. doi:10.1287/mnsc.2021.02709 | Large-scale fake volume; very high turnover is a warning, near-zero is a dead market |
| D1c attention, D3a momentum | Liu & Tsyvinski (2021), *Review of Financial Studies* 34(6), 2689–2727, doi:10.1093/rfs/hhaa113; Liu, Tsyvinski & Wu (2022), *Journal of Finance* 77(2), 1133–1177, doi:10.1111/jofi.13119 | Crypto returns relate to momentum and investor attention |
| D2a, D2b authorities | Solana Program Library, Token Program documentation, https://spl.solana.com/token | A mint authority can create supply; a freeze authority can freeze accounts |
| D2c concentration, D3c age | Cernera et al. (2023), USENIX Security 23, 3349–3366; Xia et al. (2021), POMACS 5(3), 1–26, doi:10.1145/3491051 | Scam tokens tend to be young and concentrated (studied on Ethereum, BNB Chain and Uniswap; used here for the general pattern) |
| D2d trust score | GeckoTerminal `gt_score` | Data-provider signal only; no paper cited |
| D3b dilution | Loughran & Ritter (1995). The New Issues Puzzle. *Journal of Finance*, 50(1), 23–51. doi:10.1111/j.1540-6261.1995.tb05166.x | Analogy: unlocks raise supply like new share issues |
| Scoring | Fishburn (1967), *Operations Research* 15(3), 537–542; Hwang & Yoon (1981), *Multiple Attribute Decision Making*, Springer | Simple Additive Weighting |
| Agents | Yao et al. (2023), ReAct: Synergizing Reasoning and Acting in Language Models, ICLR 2023 | Reason, act, observe loop |

---

## 19. Proof: the backtest and its honest result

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

**Limits.** Survivorship bias (dead coins leave the category), four formation dates, a 90-day horizon, 3 of 10 indicators. Rerun with `npm run backtest`; full numbers in [docs/04-backtest.md](04-backtest.md) and `/api/backtest`.

---

## 20. Real runs on 12 December 2026

Nine analyses against the live CoinGecko API and Solana mainnet RPC, recorded on 12 December 2026 (UTC). Wall time is the full HTTP round trip on a local machine.

| Query | Coin | Mode | Agents | Score | Rating | Knockout | Evidence records | Rejected sentences | Wall time |
|---|---|---|---|---|---|---|---|---|---|
| `bonk` | Bonk | agentic | A1 A2 A3 | 80.0 | Healthy | no | 8 | 0 | 8.3 s |
| `jupiter-exchange-solana` | Jupiter | agentic | A1 A2 A3 | 80.0 | Healthy | no | 8 | 2 | 6.9 s |
| `ponke` | PONKE | agentic | A1 A2 A3 | 90.0 | Healthy | no | 8 | 1 | 7.0 s |
| `dogwifcoin` | dogwifhat | deterministic | none | 95.0 | Healthy | no | 8 | 0 | 1.4 s |
| `58QyXQ1U…dfUhZ` | AI Frontier | agentic | A1 A2 A3 | 35.0 | Risky | **yes** | 8 | 5 | 11.1 s |
| `A5uLjxNR…s5AaL` | Quantum Pepe | deterministic | none | 40.0 | Caution | no | 8 | 0 | 3.1 s |
| `HrXVHg2C…cETCH` | MOONCAT | agentic | A1 A2 A3 | 30.0 | Risky | no | 5 | 1 | 13.7 s |
| `HrXVHg2C…cETCH` | MOONCAT | partial | A1 | 30.0 | Risky | no | 5 | 0 | 2.7 s |
| `Hmonn6V5…78urPU` | Trump Accounts | partial | A1 A2 | 35.0 | Risky | no | 5 | 1 | 7.3 s |

**Indicator values per run**

| Coin | D1a | D1b | D1c | D2a | D2b | D2c | D2d | D3a | D3b | D3c |
|---|---|---|---|---|---|---|---|---|---|---|
| Bonk | $660.93K (50) | 0.0580 (100) | 209,892 (100) | revoked (100) | revoked (100) | 40.38% (50) | 54.5 (50) | −0.4 pp (50) | 1.00 (100) | 1,445 d (100) |
| Jupiter | $3.03M (100) | 0.0519 (100) | 139,039 (100) | revoked (100) | revoked (100) | 64.71% (0) | 89.6 (100) | +6.3 pp (100) | 0.48 (0) | 1,047 d (100) |
| PONKE | $1.09M (100) | 0.5226 (100) | 147,705 (100) | burned `1111…1111` (100) | revoked (100) | 50.29% (0) | 80.3 (100) | +20.9 pp (100) | 1.00 (100) | 1,085 d (100) |
| dogwifhat | $3.41M (100) | 0.1823 (100) | 118,955 (100) | revoked (100) | revoked (100) | 44.88% (50) | 84.0 (100) | +3.5 pp (100) | 1.00 (100) | 1,096 d (100) |
| AI Frontier | $130.45K (50) | 15.9263 (0) | 12 (0) | **set `Gvu8…fZSk` (0)** | revoked (100) | 71.02% (0) | 71.9 (100) | n/a (0) | 1.00 (100) | 21 d (0) |
| Quantum Pepe | $138.46K (50) | n/a (0) | 31 (0) | revoked (100) | revoked (100) | 30.31% (50) | 73.1 (100) | n/a (0) | 0.00 (0) | 2 d (0) |
| MOONCAT | $68.01K (0) | n/a (0) | n/a (0) | revoked (100) | revoked (100) | 34.60% (50) | 58.4 (50) | n/a (0) | n/a (0) | n/a (0) |
| Trump Accounts | $76.41K (0) | n/a (0) | n/a (0) | revoked (100) | revoked (100) | 26.80% (100) | 63.2 (50) | n/a (0) | n/a (0) | n/a (0) |

What these runs show:

- **Same score, different reasons.** Bonk and Jupiter both score 80.0, but Jupiter loses on holder concentration (64.71%) and dilution (market cap / FDV 0.48), while Bonk loses on liquidity, concentration, trust score and momentum.
- **A burned authority counts as revoked.** PONKE's mint authority points to the system "burn" address, which no one can sign for.
- **The knockout decides.** AI Frontier is Risky because of one onchain field, regardless of the average.
- **Missing data costs points.** Fresh tokens without a CoinGecko coin page (MOONCAT, Trump Accounts) are scored on onchain data only and cannot reach Healthy.
- **Modes do not change scores.** MOONCAT scores 30.0 in both the agentic and the partial run.
- **The gate works in the open.** Five sentences were rejected in the AI Frontier run, and each one is listed in the report.

The complete responses for Bonk and AI Frontier are in the [appendix](#31-appendix-complete-real-api-responses).

---

## 21. Languages, themes and accessibility

**204 languages.** English (the default and reference text) and Bahasa Indonesia are written by hand. The other 202 are machine translated with `scripts/translate.mts` and marked "machine translated" in the picker. Any key missing or failing validation falls back to English, so the interface never shows a blank. Arabic, Hebrew, Persian, Urdu and other right-to-left scripts switch the page direction.

**It opens in your language.** On the first visit, `middleware.ts` picks a language from the visitor's country (the hosting platform's IP country header), then from the browser's `Accept-Language`, then English. A manual choice in the picker is remembered and always wins. A link with `?lang=xx` also works.

**Fast switching.** The language dictionary starts downloading in a small boot script before the page renders, so translated text appears with the first paint instead of a second later.

**Light and dark.** A toggle in the header; the first visit follows the system setting. The choice is applied before paint, so there is no flash.

**Accessibility.** Keyboard reachable controls with visible focus rings, `aria` labels on icon buttons, the language picker searchable by English name, native name or code, and reduced motion when the system asks for it.

| Dark theme | Report | Mobile |
|---|---|---|
| ![Dark](screenshots/home-dark.png) | ![Report](screenshots/report.png) | ![Mobile](screenshots/mobile.png) |

---

## 22. Tests

```bash
npm run type-check   # TypeScript strict, no emit
npm test             # 35 unit tests, no network
```

| File | What it covers |
|---|---|
| `tests/rubric.test.ts` | Ten indicators with English and Indonesian thresholds, boundary values of every check, authority rules, classes |
| `tests/gate.test.ts` | Number extraction ($, %, K/M/B, commas), evidence and indicator ids ignored, numbers accepted at shown precision, `E-calc` values, numbers not in cited evidence rejected, number tidy-up |
| `tests/hash.test.ts` | SHA-256 known vector, canonical JSON key order at every level, deterministic hash that ignores non-hashed fields, hash changes when a score changes |
| `tests/pipeline.test.ts` | Mint detection, query resolution (mint, exact id, search, coin without Solana mint), 60-second cache, full deterministic report and hash, knockout, burned authority, non-Solana coin, stablecoin out of scope, unknown query |
| `tests/live-smoke.ts` | Optional: one live analysis against a running server (`node scripts/launch.mjs check`) |

Last local run: type-check passed, **35 passed, 0 failed**, production build passed.

---

## 23. Project layout

```
keelscore/
├─ app/
│  ├─ page.tsx               home: hero, examples, sample card, pipeline, rubric simulator
│  ├─ analyze/               report page (AnalyzeClient.tsx)
│  ├─ method/                rubric, formulas, citations
│  ├─ proof/                 backtest results
│  ├─ verify/                devnet memo + hash verification
│  ├─ api/analyze|backtest|example|version/route.ts
│  └─ layout.tsx             boot script: theme and language before paint
├─ components/               header, language picker, report parts, evidence drawer, wallet list
├─ lib/
│  ├─ rubric.ts              thresholds, scoring, classes (the only place scores are made)
│  ├─ hash.ts                canonical JSON + SHA-256 (server and browser)
│  ├─ record.ts              wallet detection, memo transaction, devnet read-back
│  ├─ i18n.ts, languages.ts  dictionaries and the 204-language list
│  └─ engine/
│     ├─ pipeline.ts         orchestration, time budget, modes
│     ├─ agents.ts, gemini.ts  A1/A2/A3 and function calling
│     ├─ data.ts, coingecko.ts, solana.ts, indicators.ts, context.ts
│     ├─ gate.ts             number gate
│     ├─ format.ts, templates.ts  number tidy-up, deterministic text
│     └─ example.ts          live example pick
├─ middleware.ts             first-visit language from country / Accept-Language
├─ scripts/                  launch.mjs, backtest.mjs, translate.mts, record-devnet.ts
├─ tests/                    unit tests and fixtures
├─ data/                     backtest-latest.json, sample report
├─ public/i18n/              202 machine-translated dictionaries
├─ public/wallets/           official wallet icons (Apache-2.0, see NOTICE.md)
├─ docs/                     architecture, scientific basis, rubric, backtest, screenshots
└─ Keelscore.cmd             one-click Windows launcher
```

---

## 24. Deploying

Keelscore is a standard Next.js 14 app and runs on any Node host.

**Vercel**

```bash
npm i -g vercel
vercel link            # pick or create the project
vercel env add COINGECKO_API_KEY production
vercel env add GEMINI_API_KEY production      # optional
vercel --prod
```

The analyze route sets `maxDuration = 60`; keep the function timeout at 60 seconds or more. The IP-country header used for the first-visit language is provided by Vercel automatically.

**Any Node server**

```bash
npm ci && npm run build
PORT=3000 npm start
```

Put it behind a reverse proxy with HTTPS. No database or persistent disk is needed.

---

## 25. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Analysis failed: CoinGecko 401` | Key missing or wrong | Check `COINGECKO_API_KEY` in `.env.local`, restart the server |
| `Analysis failed: CoinGecko 429` | Rate limit | Wait a minute; the 60-second cache helps on repeats |
| 404 "not found" | No CoinGecko coin and no Solana mint match | Use the CoinGecko id (from the coin's URL) or paste the mint address |
| Report says `mode: deterministic` | No `GEMINI_API_KEY`, Gemini error, or time budget | Expected; scores are the same. Add the key for agent-written text |
| Mint check shows "data not available" | Public mainnet RPC throttled | Set `SOLANA_RPC_URL` to a private RPC |
| `Error: listen EADDRINUSE :3000` | Port in use | Stop the other process or run `npx next start -p 3001` |
| Wallet button says "Not installed" | No injected wallet | Install a wallet extension and reload |
| Record fails with "insufficient funds" | Wallet has no devnet SOL | Fund the wallet on devnet; the app never airdrops |
| Verify says mismatch | The file was edited, or it is from another transaction | Use the exact JSON downloaded before recording |
| Page stays in English in another country | A manual choice was saved earlier | Pick the language in the header, or open with `?lang=xx` |
| Build fails on Node 16 | Old Node | Install Node 18 or newer |

---

## 26. FAQ

**Is this investment advice?** No. Keelscore describes a token's current condition from public data. It does not tell you to buy, sell or hold.

**Does a Healthy rating mean the price will go up?** No. The backtest shows the score does not predict price. Healthy means the checked risks are low today.

**Why can a coin with a high average still be Risky?** Because a live mint or freeze authority is a knockout. One key can undo every other strength.

**Do the AI agents decide the score?** No. Code computes every score from fixed thresholds. Agents fetch data and write explanations, and the number gate drops any sentence they cannot back with evidence.

**What happens without a Gemini key?** The app runs the same pipeline deterministically and gives the same scores, with template text.

**Why record on devnet and not mainnet?** The record is a proof of existence, not a payment. Devnet is free to use and keeps the demo safe. The memo format works the same on mainnet.

**Can I check a token that is not on CoinGecko?** Partly. If CoinGecko has onchain data for the mint, Keelscore scores what it can; missing checks score 0 and say why.

**Why are stablecoins excluded?** Their risk lives in reserves and redemption, which these checks do not measure.

**Can I change the thresholds?** Yes, in `lib/rubric.ts`. Run `npm test` afterwards; the rubric tests pin every boundary.

**How do I cite the data?** "Powered by CoinGecko API", linked to https://www.coingecko.com/en/api. The app shows this on every report.

---

## 27. Security and privacy

- The CoinGecko and Gemini keys stay on the server. They are never sent to the browser, never logged and stripped from every endpoint path stored as evidence.
- `.env.local` is git-ignored. `.env.example` contains no values.
- Keelscore has no accounts, no cookies except the language preference (`ks-geo`, one day) and stores nothing on the server.
- The wallet flow asks only for a connection and one memo transaction signature. The app never asks for a seed phrase, never requests token approvals and never moves funds.
- Wallet detection reads only the injected provider objects; nothing is sent to any server.

---

## 28. Limitations and risks

- **The score does not predict price.** Published, tested, and stated in the app.
- **The backtest covers 3 of 10 indicators** at four formation dates and has survivorship bias.
- **Data can be missing or wrong.** CoinGecko and onchain indexers can lag. Missing data scores 0 and the reason is shown. The chain overrides CoinGecko for authorities.
- **Holder share can mislead.** Top-10 share counts pool and exchange wallets as holders.
- **Revoked authority is not total safety.** A token can still be dumped by large holders, or have a malicious transfer hook in Token-2022.
- **Machine translations can be imperfect.** English is the reference text.
- **Devnet is not permanent.** Devnet can be reset; for a permanent record, the same memo can be sent on mainnet.

---

## 29. Changelog

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-13 | First public version: rubric and knockout, CoinGecko and Solana data, three agents with input and number gates, evidence drawer and agent trace, report hash, devnet record and `/verify`, backtest and `/proof`, `/method`, 204 languages with first-visit language from country, light and dark themes, one-click launcher, demo video |
| 0.1.1 | 2026-12-13 | `/analyze` without a query now shows the search box and examples; hero title without the coloured italic word; decorative grid, gradients and blur in animations removed; body text uses the system font |

Keelscore was started on 2026-12-08; everything in this repository was built from then on.

---

## 30. Attribution, licences and credits

- **Data by [CoinGecko](https://www.coingecko.com/en/api).** Shown on every report and page footer.
- **Solana** mainnet RPC (read-only) and devnet with the SPL Memo program.
- Wallet icons from the Solana Wallet Adapter packages, Apache-2.0; see `public/wallets/NOTICE.md`.
- Fonts and libraries: Next.js, React, Tailwind CSS, `@solana/web3.js` under their own licences.
- Demo video music generated with Lyria; voice-over generated with Gemini text-to-speech.
- Keelscore is released under the **MIT License**, see [LICENSE](LICENSE).

**Not investment advice.** Keelscore is an information tool.

---

## 31. Appendix: complete real API responses

Unedited `POST /api/analyze` responses from 12 December 2026, including every evidence record and the full agent trace. API keys never appear in them: endpoint paths are stored with the key removed.

### Bonk (`bonk`): Healthy 80.0

HTTP 200, wall time 8.3 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "bonk",
  "asOf": "2026-12-12T14:52:48.950Z",
  "coin": {
    "coinId": "bonk",
    "mint": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    "name": "Bonk",
    "symbol": "BONK",
    "image": "https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg?1696527587",
    "categories": [
      "BNB Chain Ecosystem",
      "Solana Ecosystem",
      "Polygon Ecosystem",
      "Meme",
      "Arbitrum Ecosystem",
      "Ethereum Ecosystem",
      "Aptos Ecosystem",
      "Dog-Themed",
      "Solana Meme",
      "Neon Ecosystem",
      "GMCI Meme Index",
      "GMCI Index",
      "Made in USA",
      "Unichain Ecosystem",
      "Coinbase 50 Index",
      "4chan-Themed"
    ],
    "priceUsd": 0.0000019,
    "marketCapUsd": 166980893
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 660933.7169,
      "display": "$660.93K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $660.93K, meeting the threshold for a score of 50 since it is at least $100,000 but below $1,000,000 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.05797064458147316,
      "display": "0.0580",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover is 0.058, placing it within the healthy 0.01 to 1.0 range for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 209892,
      "display": "209,892",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention reaches 209,892 watchlist users, satisfying the requirement of at least 100,000 for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority is successfully revoked, earning the maximum score of 100 (E2, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority is successfully revoked, earning the maximum score of 100 (E2, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 40.382,
      "display": "40.38%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 40.38%, which falls in the range of 30% to 50% for a score of 50 (E4, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 54.51208441558442,
      "display": "54.5",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 54.5, achieving a score of 50 as it is at or above 40 (E4, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": -0.3870101743647787,
      "display": "-0.4 pp",
      "score": 50,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 50)",
      "evidenceIds": [
        "E5",
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is -0.4 pp, scoring 50 for falling within the -20 pp to 0 range (E5, E3, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap to FDV ratio is 1.00, meeting the criteria of at least 0.8 for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1445,
      "display": "1,445 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Price history spans 1,445 days, easily surpassing the 365-day threshold for a score of 100 (E5, E-calc)."
    }
  ],
  "score": 80,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "Bonk has a market capitalization of $166,980,893, placing it tenth among the 20 peers evaluated in the Meme category.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "The coin's market cap to fully diluted valuation ratio is 1, indicating that all tokens are currently circulating.",
      "evidenceIds": [
        "E1"
      ]
    },
    {
      "text": "Over the trailing 30 days, Bonk recorded a price return of -27.52%, compared to a peer median return of -27.09%.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Bonk has a history of 1445 days and achieves an overall health and safety score of 80.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders concentration for Bonk is 40.38% of the supply.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The strongest case against this health and safety rating points to moderate liquidity depth of $660.93K and a top-10 holder concentration of 40.38%, which reflect potential vulnerability to sudden market shifts and whale dominance despite authority revocations and established trading history (E6, E4, E-calc). Furthermore, a GeckoTerminal trust score of 54.5 indicates that market quality metrics across decentralized exchanges are only mediocre rather than pristine (E4, E-calc).",
  "selfChecks": [
    "Verify mint and freeze authority revocation status directly on a Solana block explorer using the mint address DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263.",
    "Check current liquidity depth and pool reserves on GeckoTerminal to confirm the recorded $660.93K figure.",
    "Examine the top holder distribution list on a block explorer to validate whether the top-10 concentration is approximately 40.38%.",
    "Review the token unlock schedule and total supply metrics to verify that the market cap to FDV ratio remains at 1.00."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/bonk",
      "fetchedAt": "2026-12-12T14:52:49.404Z",
      "data": {
        "id": "bonk",
        "symbol": "bonk",
        "name": "Bonk",
        "image": "https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg?1696527587",
        "categories": [
          "BNB Chain Ecosystem",
          "Solana Ecosystem",
          "Polygon Ecosystem",
          "Meme",
          "Arbitrum Ecosystem",
          "Ethereum Ecosystem",
          "Aptos Ecosystem",
          "Dog-Themed",
          "Solana Meme",
          "Neon Ecosystem",
          "GMCI Meme Index",
          "GMCI Index",
          "Made in USA",
          "Unichain Ecosystem",
          "Coinbase 50 Index",
          "4chan-Themed"
        ],
        "platforms": {
          "solana": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
          "neon-evm": "0xd4b6520f7fb78e1ee75639f3376c581a71bcdb0e",
          "ethereum": "0x1151cb3d861920e07a38e03eead12c32178567f6",
          "unichain": "0xbbe97f3522101e5b6976cbf77376047097ba837f",
          "polygon-pos": "0xe5b49820e5a1063f6f4ddf851327b5e8b2301048",
          "binance-smart-chain": "0xa697e272a73744b343528c3bc4702f2565b2f422",
          "arbitrum-one": "0x09199d9a5f4448d0848e4395d065e1ad9c4a1f74",
          "aptos": "0x2a90fae71afc7460ee42b20ee49a9c9b29272905ad71fef92fbd8b3905a24b56"
        },
        "watchlist_portfolio_users": 209892,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.0000019,
          "market_cap_usd": 166980893,
          "fully_diluted_valuation_usd": 166980893,
          "total_volume_usd": 9679990,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -27.51579
        }
      }
    },
    {
      "id": "E2",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263, jsonParsed)",
      "fetchedAt": "2026-12-12T14:52:51.119Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "8799425366528610758",
        "decimals": 5,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E3",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:51.268Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info",
      "fetchedAt": "2026-12-12T14:52:51.339Z",
      "data": {
        "address": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
        "name": "Bonk",
        "symbol": "Bonk",
        "coingecko_coin_id": "bonk",
        "gt_score": 54.51208441558442,
        "gt_score_details": {
          "pool": 62.857,
          "transaction": 64,
          "creation": 100,
          "info": 100,
          "holders": 68.75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 1015316,
          "distribution_percentage": {
            "top_10": "40.382",
            "11_20": "9.804",
            "21_40": "11.6299",
            "rest": "38.1841"
          },
          "last_updated": "2026-12-12T14:43:07Z"
        },
        "categories": [
          "Bonk Flippers",
          "Charms Character"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/bonk/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:51.382Z",
      "data": {
        "length": 1446,
        "first": [
          1672272000000,
          1.250801647996199e-7
        ],
        "at30": [
          1794441600000,
          0.0000027337694185586028
        ],
        "last": [
          1797087100000,
          0.000001899609388979829
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools",
      "fetchedAt": "2026-12-12T14:52:51.490Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 183199.3206,
            "pool_created_at": "2026-05-01T00:00:04Z"
          },
          {
            "address": "31p1hptjhFo6ZD8oBqkfutNXQKGGPyi7YcEAfsyKW777",
            "name": "Bonk / USDC",
            "dex": "meteora",
            "reserve_in_usd": 146991.0402,
            "pool_created_at": "2026-05-01T01:08:20Z"
          },
          {
            "address": "5Dp922oSaj9rdLHTxZzq1B7QV7KmwY7U7K1JNCRhc45J",
            "name": "Bonk / USDC",
            "dex": "zerofi",
            "reserve_in_usd": 57445.7428,
            "pool_created_at": "2026-06-16T19:28:58Z"
          },
          {
            "address": "3ne4mWqdYuNiYrYZC9TrA3FcfuFdErghH97vNPbjicr1",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 45557.5258,
            "pool_created_at": "2023-07-05T14:33:04Z"
          },
          {
            "address": "6oFWm7KPLfxnwMb3z5xwBoXNSPP3JJyirAPqPSiVcnsp",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3934.535,
            "pool_created_at": "2024-05-10T09:34:00Z"
          },
          {
            "address": "AtcGozT6i1GR3wJAjVwRwmt7qbHqZrBUqKs2DcMAKoVe",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 16735.9758,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BqnpCdDLPV2pFdAaLnVidmn3G93RP2p5oRdGEY2sJGez",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 78644.0517,
            "pool_created_at": "2023-07-05T14:39:01Z"
          },
          {
            "address": "GtKKKs3yaPdHbQd2aZS4SfWhy8zQ988BJGnKNndLxYsN",
            "name": "Bonk / SOL 0.25%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 18878.4212,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "8QaXeHBrShJTdtN1rWCccBxpSVvKksQ2PCu5nufb2zbk",
            "name": "Bonk / USDC",
            "dex": "orca",
            "reserve_in_usd": 29999.966,
            "pool_created_at": "2023-07-05T14:33:05Z"
          },
          {
            "address": "G7mw1d83ismcQJKkzt62Ug4noXCjVhu3eV7U5EMgge6Z",
            "name": "Bonk / USDC",
            "dex": "raydium",
            "reserve_in_usd": 19005.7863,
            "pool_created_at": "2023-01-05T08:16:55Z"
          },
          {
            "address": "9ucgk73G6sxrLv1eRZ6AwDSzxhb9FMXSdecihFzDfZ8W",
            "name": "memecoin / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2110.4549,
            "pool_created_at": "2026-12-11T18:07:08Z"
          },
          {
            "address": "J5oeFQS11fWvZiqYPmx5oZGhcwMThe5dgcZ5GTM7kY9m",
            "name": "Runner / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2094.5519,
            "pool_created_at": "2026-12-11T22:29:01Z"
          },
          {
            "address": "7eexH14UjhNxJe6zTT3f1Vb1E8iACsBMVaWheDEmxdT2",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 4987.8654,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "278P6iwdEeX5tUFMGxmi2tii3EAho4iHzfiroKLKCQKj",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 12334.5544,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "HVNwzt7Pxfu76KHCMQPTLuTCLTm6WnQ1esLv4eizseSv",
            "name": "Bonk / SOL",
            "dex": "raydium",
            "reserve_in_usd": 10645.3462,
            "pool_created_at": "2023-01-05T08:27:43Z"
          },
          {
            "address": "FLjduG53HF2T9WuJLsZuwJKAVm8Gs91h3NqkGb1dy6gi",
            "name": "Bonnie / Bonk",
            "dex": "raydium",
            "reserve_in_usd": 7636.2872,
            "pool_created_at": "2026-10-20T14:45:03Z"
          },
          {
            "address": "EzvKzLZdquFeFYV6vQovKpaDnQAubwaFCh58QuYvwYnH",
            "name": "PSYDUCK / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2172.2503,
            "pool_created_at": "2026-12-11T17:13:37Z"
          },
          {
            "address": "N4xy6PT672fPyA969nQy7jTQ17AsMZ1jrbgm8ZvRKYK",
            "name": "Bonk / USDC",
            "dex": "meteora",
            "reserve_in_usd": 5990.9935,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "9gmjKZ6cmMyBVa7ZfzGNEgf62K1B9G46yTY8ysBbuAHw",
            "name": "山羊 / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 1633.971,
            "pool_created_at": "2026-12-11T18:35:01Z"
          },
          {
            "address": "2Sra9Xw28W25LecbFhHzV4nP2BoWx7G1mqyMJPnJHFF5",
            "name": "BOP / Bonk",
            "dex": "raydium",
            "reserve_in_usd": 10935.0767,
            "pool_created_at": "2026-09-22T05:28:12Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:52:52.139Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 660933.7169,
        "turnover": 0.05797064458147316,
        "watchlist_users": 209892,
        "top10_pct": 40.382,
        "gt_score": 54.51208441558442,
        "return_30d_pct": -30.513181686646785,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": -0.3870101743647787,
        "mc_fdv": 1,
        "history_days": 1445,
        "score": 80,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 130020083.5,
        "peer_median_return_30d_pct": -27.09365,
        "coin_rank_in_category": 10
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:52:53.314Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": 10,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "dogwifcoin",
            "symbol": "wif",
            "market_cap": 113701593,
            "price_change_percentage_30d": -25.3666
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          },
          {
            "id": "fartcoin",
            "symbol": "fartcoin",
            "market_cap": 54794959,
            "price_change_percentage_30d": -50.2717
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=bonk",
      "evidenceId": "E1",
      "ok": true,
      "ms": 454
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id bonk",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1402,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      "evidenceId": "E2",
      "ok": true,
      "ms": 286
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E3",
      "ok": true,
      "ms": 462
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      "evidenceId": "E4",
      "ok": true,
      "ms": 518
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=bonk points=1446",
      "evidenceId": "E5",
      "ok": true,
      "ms": 565
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 666
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 649,
      "detail": "gemini-3.5-flash-lite · answer (60 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 80, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 549,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 626
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1105,
      "detail": "gemini-3.5-flash-lite · answer (851 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2310,
      "detail": "gemini-3.5-flash-lite · answer (2281 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (5 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    }
  ],
  "hash": "d756f7de797af00388d8e1ed9040b1e82927920d1a0d1bf4a275b7567198f84d",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 7782
}
```

</details>

### AI Frontier (`58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ`): Risky, knockout

HTTP 200, wall time 11.1 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
  "asOf": "2026-12-12T09:51:03.168Z",
  "coin": {
    "coinId": "ai-frontier",
    "mint": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
    "name": "AI Frontier",
    "symbol": "FRONTIER",
    "image": "missing_small.png",
    "categories": [
      "Decentralized Finance (DeFi)",
      "Solana Ecosystem"
    ],
    "priceUsd": 0.829682,
    "marketCapUsd": 200989
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 130447.1444,
      "display": "$130.45K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "The pool reserves stand at $130,447.1444, meeting the $100,000 threshold for a score of 50 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 15.926254670653618,
      "display": "15.9263",
      "score": 0,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover (24h volume / market cap) is 15.9263, which scores 0 under the rule \"100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading)\" (E2, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 12,
      "display": "12",
      "score": 0,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has only 12 watchlist users, failing to reach the minimum 10,000 user threshold for a non-zero score (E2, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk",
      "display": "set (Gvu8…fZSk)",
      "score": 0,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 0)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "knockout": true,
      "reason": "Mint authority is active and assigned to Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk, triggering an immediate knockout (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority has been revoked, satisfying the safety requirement for a full score of 100 (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 71.0232,
      "display": "71.02%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The top 10 holders control 71.0232% of the token supply, exceeding the 50% threshold and scoring 0 (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 71.94805194805195,
      "display": "71.9",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 71.9, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E5",
        "E4"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The market cap to fully diluted valuation ratio is 1, earning a full score of 100 (E2, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 21,
      "display": "21 days",
      "score": 0,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has only 21 days of recorded price history, which falls below the 90-day minimum requirement for a higher score (E5, E-calc)."
    }
  ],
  "score": 35,
  "outlook": "Risky",
  "knockout": true,
  "findings": [
    {
      "text": "AI Frontier has a market capitalization of $200989, which is significantly smaller than the peer median market capitalization of $1322793112.5 within the Decentralized Finance (DeFi) category.",
      "evidenceIds": [
        "E2",
        "E7"
      ]
    },
    {
      "text": "The token features a fully diluted valuation ratio of 1, reflecting that all tokens are currently in circulation.",
      "evidenceIds": [
        "E2",
        "E-calc"
      ]
    },
    {
      "text": "The project maintains liquidity of $130447.1444 and has a relatively short operating history of 21 days.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "Top holders control 71.0232% of the token supply, indicating concentration among the largest wallets.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The rating is Risky because an authority is still set, but an authority holder can be a multisig or a team that never uses it; the other indicators (D2b freeze authority revoked, D2d geckoterminal trust score, D3b market cap / fdv) show what the market thinks apart from that risk.",
  "selfChecks": [
    "Check Solscan to confirm if mint authority Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk is still active for mint 58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
    "Verify total pool liquidity of $130,447.1444 directly on GeckoTerminal",
    "Inspect the top 10 holder wallets on Solscan to verify if they hold 71.0232% of the supply"
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "AI Frontier demonstrates a high 24-hour trading turnover ratio of 15.926254670653618 based on daily trading volume of $3201002.",
      "why": "numbers not found in cited evidence: 15.926254670653618"
    },
    {
      "agent": "A3",
      "text": "The 24-hour turnover ratio is exceptionally high at 15.926254670653618, resulting in a score of 0 due to potential wash trading risks (E2, E-calc).",
      "why": "numbers not found in cited evidence: 15.926254670653618"
    },
    {
      "agent": "A3",
      "text": "GeckoTerminal assigned a trust score of 71.94805194805195, placing it above the 70 benchmark for a maximum score of 100 (E1, E-calc).",
      "why": "numbers not found in cited evidence: 71.94805194805195"
    },
    {
      "agent": "A3",
      "text": "Despite the token receiving a Risky rating due to an unrevoked mint authority (E3) and concentrated supply among the top 10 holders at 71.0232% (E1), it maintains decent liquidity depth of $130,447.1444 (E6) and a fully diluted valuation ratio of 1 (E2). Furthermore, it achieved a high GeckoTerminal trust score of 71.94805194805195 (E1) and has successfully revoked its freeze authority (E3).",
      "why": "numbers not found in cited evidence: 71.94805194805195"
    },
    {
      "agent": "A3",
      "text": "Confirm price volume and turnover ratio of 15.926254670653618 on GeckoTerminal",
      "why": "numbers not found in evidence: 15.926254670653618"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"yes\", Solana RPC reports Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/info",
      "fetchedAt": "2026-12-12T09:51:03.534Z",
      "data": {
        "address": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
        "name": "AI Frontier",
        "symbol": "FRONTIER",
        "coingecko_coin_id": "ai-frontier",
        "gt_score": 71.94805194805195,
        "gt_score_details": {
          "pool": 37.143,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 87.5
        },
        "mint_authority": "yes",
        "freeze_authority": "no",
        "holders": {
          "count": 11989,
          "distribution_percentage": {
            "top_10": "71.0232",
            "11_20": "10.6766",
            "21_40": "5.6846",
            "rest": "12.6156"
          },
          "last_updated": "2026-12-12T09:50:17Z"
        },
        "categories": [],
        "image_url": "missing_large.png"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/ai-frontier",
      "fetchedAt": "2026-12-12T09:51:03.843Z",
      "data": {
        "id": "ai-frontier",
        "symbol": "frontier",
        "name": "AI Frontier",
        "image": "missing_small.png",
        "categories": [
          "Decentralized Finance (DeFi)",
          "Solana Ecosystem"
        ],
        "platforms": {
          "solana": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ"
        },
        "watchlist_portfolio_users": 12,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.829682,
          "market_cap_usd": 200989,
          "fully_diluted_valuation_usd": 200989,
          "total_volume_usd": 3201002,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": null
        }
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:05.501Z",
      "data": {
        "mintAuthority": "Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk",
        "freezeAuthority": null,
        "supply": "250629168145",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:05.718Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/ai-frontier/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:05.783Z",
      "data": {
        "length": 22,
        "first": [
          1795305600000,
          0.7026266491030495
        ],
        "at30": null,
        "last": [
          1797068990000,
          0.8346650116608004
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/pools",
      "fetchedAt": "2026-12-12T09:51:05.954Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "FCiJLAZd28MNbSFTCqkBR1iFWcngutemqePio8wqFE44",
            "name": "FRONTIER / SOL",
            "dex": "raydium-clmm",
            "reserve_in_usd": 68594.7094,
            "pool_created_at": "2026-10-15T18:26:00Z"
          },
          {
            "address": "2yAWrnLhNdUqm3bz2JRYY3CrY8jMoDdzxWf1EG2ZdcsV",
            "name": "FRONTIER / SOL",
            "dex": "meteora",
            "reserve_in_usd": 7953.2119,
            "pool_created_at": "2026-10-19T18:51:52Z"
          },
          {
            "address": "6UKnbDsSUSUVAHJ7JKVK1kUJW5TEQiu77HR6vrPb2NcX",
            "name": "FRONTIER / ASI",
            "dex": "raydium",
            "reserve_in_usd": 7504.1287,
            "pool_created_at": "2026-12-11T20:58:57Z"
          },
          {
            "address": "FPDXk73D1ZomL8PRirLs1QDwxABAfxvYdQCd43jykLvf",
            "name": "FRONTIER / CRYPTO",
            "dex": "raydium",
            "reserve_in_usd": 3396.406,
            "pool_created_at": "2026-12-11T23:48:48Z"
          },
          {
            "address": "G8GpTZhR8cWkt6BftCnRzK2Q75BuUWvj1gHPgqNaa1mn",
            "name": "FRONTIER / CI",
            "dex": "raydium",
            "reserve_in_usd": 4018.9185,
            "pool_created_at": "2026-12-11T23:54:23Z"
          },
          {
            "address": "5BjniLyJEyhpfLoqkCEghR2LZSt1yhgiifgsh3H16x7F",
            "name": "AGI / FRONTIER",
            "dex": "raydium",
            "reserve_in_usd": 2590.6386,
            "pool_created_at": "2026-12-12T00:31:23Z"
          },
          {
            "address": "DDZVpLkVsoPsDtw9MuurLNZi291iFaTP4BWewkamK6Pj",
            "name": "FRONTIER / Pizza",
            "dex": "raydium",
            "reserve_in_usd": 12453.1629,
            "pool_created_at": "2026-12-12T09:49:28Z"
          },
          {
            "address": "3JU2EtSR1aJrB8k6R1PgrsGbV7ZN8a2skxnpCRLYVisW",
            "name": "CI / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1776.418,
            "pool_created_at": "2026-12-11T23:53:57Z"
          },
          {
            "address": "A9DhXVHod1RDninBAkHkUQUFumW3D3TgVzmn7WA5BTs9",
            "name": "AICOIN / FRONTIER",
            "dex": "raydium",
            "reserve_in_usd": 2280.862,
            "pool_created_at": "2026-12-11T11:49:40Z"
          },
          {
            "address": "6hqAwEVmG49HtwmgSMtis5qyGQ9AnLcycU2HSKkV8n13",
            "name": "FRONTIER / ASI",
            "dex": "raydium",
            "reserve_in_usd": 2772.5572,
            "pool_created_at": "2026-12-12T00:34:33Z"
          },
          {
            "address": "FxogR84pJTjeRje6EL61XJeP2bGcmkRkEFfxjahcKirf",
            "name": "FRONTIER / CRYPTO",
            "dex": "raydium",
            "reserve_in_usd": 2679.2603,
            "pool_created_at": "2026-12-11T23:49:22Z"
          },
          {
            "address": "DNTVhebDLM4uYaanK2sVVAxPgniCMfgEr8R17cgzHRpz",
            "name": "AI / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 2018.0591,
            "pool_created_at": "2026-12-11T11:33:30Z"
          },
          {
            "address": "4xPRETmC5VDvbuYRJNUzqXoifGKVMuTLEBU5USRnZjzc",
            "name": "CI / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1934.2062,
            "pool_created_at": "2026-12-12T00:07:30Z"
          },
          {
            "address": "3qdQC9ak6AMhXR43D29rV3QNZdcZUVQf8HRWqRw2V88N",
            "name": "CRYPTO / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1681.5314,
            "pool_created_at": "2026-12-11T23:52:26Z"
          },
          {
            "address": "GmWv6sdumJEDDwMqkpeK32Kiwm3RsoXtts7wJBwZgziq",
            "name": "FRONTIER / SGI",
            "dex": "raydium",
            "reserve_in_usd": 2046.6144,
            "pool_created_at": "2026-12-12T00:32:41Z"
          },
          {
            "address": "7efeA7fK86rkgiSFHW5EJyeTz44qzntAZdrBjHko92jS",
            "name": "FRONTIER / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 95.6323,
            "pool_created_at": "2026-11-24T20:16:15Z"
          },
          {
            "address": "2aXQSbEYcB4zTfPvGUbCW2RSaSN4tgBTJ1prubzQ5u22",
            "name": "AICOIN / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1640.9449,
            "pool_created_at": "2026-12-12T00:13:23Z"
          },
          {
            "address": "E7StLTJL5vWVmsncZMHWCWdyXFuxWoGAsLqyFzxQ5oGP",
            "name": "CRYPTO / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1648.9398,
            "pool_created_at": "2026-12-11T23:49:02Z"
          },
          {
            "address": "BE4oxyHuXHTsvBAuWu9aQQTBsbZre7ASFjMF9DPCSFdQ",
            "name": "AGI / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1662.7574,
            "pool_created_at": "2026-12-12T00:31:04Z"
          },
          {
            "address": "4YRaZ7edmWEW7KdVsce5dzeTYC7QnHjrXBRq3mSWHyK4",
            "name": "ENERGY / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1698.1854,
            "pool_created_at": "2026-12-12T00:18:50Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:06.723Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 130447.1444,
        "turnover": 15.926254670653618,
        "watchlist_users": 12,
        "top10_pct": 71.0232,
        "gt_score": 71.94805194805195,
        "mc_fdv": 1,
        "history_days": 21,
        "score": 35,
        "peer_category": "Decentralized Finance (DeFi)",
        "peer_count": 20,
        "peer_median_market_cap_usd": 1322793112.5,
        "peer_median_return_30d_pct": -28.3687,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=decentralized-finance-defi&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T09:51:08.548Z",
      "data": {
        "category_id": "decentralized-finance-defi",
        "category_name": "Decentralized Finance (DeFi)",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "hyperliquid",
            "symbol": "hype",
            "market_cap": 14255233915,
            "price_change_percentage_30d": -15.9187
          },
          {
            "id": "staked-ether",
            "symbol": "steth",
            "market_cap": 14092799391,
            "price_change_percentage_30d": -28.6331
          },
          {
            "id": "wrapped-steth",
            "symbol": "wsteth",
            "market_cap": 6831820115,
            "price_change_percentage_30d": -28.529
          },
          {
            "id": "chainlink",
            "symbol": "link",
            "market_cap": 5541766639,
            "price_change_percentage_30d": -28.2084
          },
          {
            "id": "dai",
            "symbol": "dai",
            "market_cap": 4200603205,
            "price_change_percentage_30d": 0.0047
          },
          {
            "id": "bitway",
            "symbol": "btw",
            "market_cap": 2882374409,
            "price_change_percentage_30d": 279.8733
          },
          {
            "id": "uniswap",
            "symbol": "uni",
            "market_cap": 2294699868,
            "price_change_percentage_30d": -38.2708
          },
          {
            "id": "spiko-amundi-overnight-swap-fund-eur",
            "symbol": "eursafo",
            "market_cap": 2250045801,
            "price_change_percentage_30d": -2.469
          },
          {
            "id": "ethena",
            "symbol": "ena",
            "market_cap": 1345688876,
            "price_change_percentage_30d": -29.5422
          },
          {
            "id": "aave",
            "symbol": "aave",
            "market_cap": 1340183363,
            "price_change_percentage_30d": -25.8658
          },
          {
            "id": "rain",
            "symbol": "rain",
            "market_cap": 1305402862,
            "price_change_percentage_30d": -51.2311
          },
          {
            "id": "just",
            "symbol": "jst",
            "market_cap": 1213100702,
            "price_change_percentage_30d": 3.9626
          },
          {
            "id": "ondo-finance",
            "symbol": "ondo",
            "market_cap": 1055858067,
            "price_change_percentage_30d": -38.6283
          },
          {
            "id": "aster-2",
            "symbol": "aster",
            "market_cap": 982212905,
            "price_change_percentage_30d": -40.9939
          },
          {
            "id": "sky",
            "symbol": "sky",
            "market_cap": 953066330,
            "price_change_percentage_30d": -28.5882
          },
          {
            "id": "morpho",
            "symbol": "morpho",
            "market_cap": 900755410,
            "price_change_percentage_30d": -36.1739
          },
          {
            "id": "pump-fun",
            "symbol": "pump",
            "market_cap": 807045735,
            "price_change_percentage_30d": -32.6319
          },
          {
            "id": "jupiter-exchange-solana",
            "symbol": "jup",
            "market_cap": 639503016,
            "price_change_percentage_30d": -23.3655
          },
          {
            "id": "syrupusdc",
            "symbol": "syrupusdc",
            "market_cap": 609499594,
            "price_change_percentage_30d": 0.4915
          },
          {
            "id": "jupiter-perpetuals-liquidity-provider-token",
            "symbol": "jlp",
            "market_cap": 575211267,
            "price_change_percentage_30d": -19.4959
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
      "evidenceId": "E1",
      "ok": true,
      "ms": 366
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=ai-frontier",
      "evidenceId": "E2",
      "ok": true,
      "ms": 309
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint resolved to CoinGecko coin ai-frontier",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1464,
      "detail": "gemini-3.5-flash · calls: get_market_chart, get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
      "evidenceId": "E3",
      "ok": true,
      "ms": 182
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E4",
      "ok": true,
      "ms": 411
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=ai-frontier points=22",
      "evidenceId": "E5",
      "ok": true,
      "ms": 475
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 644
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 768,
      "detail": "gemini-3.5-flash · answer (124 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 35, rating Risky (knockout)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1082,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=decentralized-finance-defi peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 743
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1658,
      "detail": "gemini-3.5-flash · answer (1000 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 15.926254670653618",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 3744,
      "detail": "gemini-3.5-flash · answer (2149 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 15.926254670653618",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 71.94805194805195",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 71.94805194805195",
      "ok": false
    }
  ],
  "hash": "8d47a1e6474cf873ad8cb948c734bc85fd014176f1aa471e642bd14a6887d935",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 10784
}
```

</details>

### Jupiter (`jupiter-exchange-solana`): Healthy 80.0

HTTP 200, wall time 6.9 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "jupiter-exchange-solana",
  "asOf": "2026-12-12T14:52:56.780Z",
  "coin": {
    "coinId": "jupiter-exchange-solana",
    "mint": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    "name": "Jupiter",
    "symbol": "JUP",
    "image": "https://coin-images.coingecko.com/coins/images/34188/small/jup.png?1704266489",
    "categories": [
      "Decentralized Exchange (DEX)",
      "Exchange-based Tokens",
      "Decentralized Finance (DeFi)",
      "Perpetuals",
      "Solana Ecosystem",
      "Launchpad",
      "GMCI DeFi Index",
      "Dex Aggregator",
      "GMCI Index",
      "Made in USA",
      "Unichain Ecosystem"
    ],
    "priceUsd": 0.194438,
    "marketCapUsd": 644987672
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 3031758.3661,
      "display": "$3.03M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $3.03M, which scores 100 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.05190256876723684,
      "display": "0.0519",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The turnover of 0.0519 falls comfortably within the normal 0.01 to 1.0 range, indicating healthy trading activity without extreme wash trading signals (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 139039,
      "display": "139,039",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention is strong with 139,039 watchlist users, surpassing the 100,000 threshold (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The mint authority has been successfully revoked, eliminating the risk of unauthorized future token minting (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority is revoked, preventing any arbitrary freezing of holder balances (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 64.7106,
      "display": "64.71%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The top-10 holders control 64.71% of the token supply, exceeding the 50% limit and yielding a zero score for concentration risk (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 89.6103896103896,
      "display": "89.6",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The GeckoTerminal trust score is 89.6, well above the 70 benchmark required for full points (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 6.343448498498958,
      "display": "+6.3 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The 30-day return relative to SOL is +6.3 pp, showing outperformance and earning maximum points (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 0.48,
      "display": "0.48",
      "score": 0,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 0)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The market cap to FDV ratio is 0.48, which sits below the 0.5 minimum for partial credit, reflecting future dilution overhead (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1047,
      "display": "1,047 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has 1,047 days of price history, easily clearing the 365-day requirement for stability and longevity (E4, E-calc)."
    }
  ],
  "score": 80,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "Jupiter has a market capitalization of 644,987,672 USD, ranking 5 in its category.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "The coin's 30-day return is -23.74 percent, compared to the category median return of -34.57 percent.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Jupiter's fully diluted valuation is 1,333,257,385 USD with a market cap to FDV ratio of 0.48.",
      "evidenceIds": [
        "E1"
      ]
    },
    {
      "text": "The 30-day trading volume for Jupiter is 33,476,517 USD, resulting in a turnover of 0.0519.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "Jupiter has a Geckoterminal score of 89.61 and 139,039 watchlist users.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 80 rests on current market data. It still scores 0 on D2c top-10 holder share, D3b market cap / fdv. A coin can lose most of its value quickly even when today's liquidity, attention and history look healthy, and none of these indicators measures the team, the product or token unlocks.",
  "selfChecks": [
    "Check the Solana blockchain explorer to verify that mint and freeze authorities remain revoked.",
    "Review the top holder distribution on a Solana token explorer to confirm the top-10 holder concentration percentage.",
    "Inspect the GeckoTerminal pool page to verify the current liquidity depth and trust score.",
    "Consult token vesting and unlock schedules to evaluate the impact of the market cap to FDV ratio."
  ],
  "rejected": [
    {
      "agent": "A3",
      "text": "The liquidity depth is $3,031,758.36, which is well above the threshold of $1,000,000 for the top score (E6, E-calc).",
      "why": "numbers not found in cited evidence: $3,031,758.36"
    },
    {
      "agent": "A3",
      "text": "Despite robust liquidity depth and a long price history spanning 1,047 days, the token carries noteworthy structural vulnerabilities. Most prominently, the top-10 holders control 64.7106% of the supply, introducing substantial centralization and concentration risk that could destabilize the market if large stakeholders liquidate positions. Furthermore, a market cap to FDV ratio of 0.48 highlights a heavy overhang of unreleased tokens, pointing to future dilution pressures that could weigh on holder value over time.",
      "why": "cites no evidence id"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/jupiter-exchange-solana",
      "fetchedAt": "2026-12-12T14:52:57.085Z",
      "data": {
        "id": "jupiter-exchange-solana",
        "symbol": "jup",
        "name": "Jupiter",
        "image": "https://coin-images.coingecko.com/coins/images/34188/small/jup.png?1704266489",
        "categories": [
          "Decentralized Exchange (DEX)",
          "Exchange-based Tokens",
          "Decentralized Finance (DeFi)",
          "Perpetuals",
          "Solana Ecosystem",
          "Launchpad",
          "GMCI DeFi Index",
          "Dex Aggregator",
          "GMCI Index",
          "Made in USA",
          "Unichain Ecosystem"
        ],
        "platforms": {
          "solana": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
          "unichain": "0xbe51a5e8fa434f09663e8fb4cce79d0b2381afad"
        },
        "watchlist_portfolio_users": 139039,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.194438,
          "market_cap_usd": 644987672,
          "fully_diluted_valuation_usd": 1333257385,
          "total_volume_usd": 33476517,
          "market_cap_fdv_ratio": 0.48,
          "price_change_percentage_30d": -23.74153
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:57.885Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN, jsonParsed)",
      "fetchedAt": "2026-12-12T14:52:58.181Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "6861485326506476",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/jupiter-exchange-solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:58.268Z",
      "data": {
        "length": 1048,
        "first": [
          1706659200000,
          2.0000130973429164
        ],
        "at30": [
          1794441600000,
          0.2551138787718589
        ],
        "last": [
          1797087100000,
          0.19444085161382946
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN/info",
      "fetchedAt": "2026-12-12T14:52:58.489Z",
      "data": {
        "address": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
        "name": "Jupiter",
        "symbol": "JUP",
        "coingecko_coin_id": "jupiter-exchange-solana",
        "gt_score": 89.6103896103896,
        "gt_score_details": {
          "pool": 85.714,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 87.5
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 824459,
          "distribution_percentage": {
            "top_10": "64.7106",
            "11_20": "6.4466",
            "21_40": "5.6417",
            "rest": "23.2011"
          },
          "last_updated": "2026-12-12T14:52:35Z"
        },
        "categories": [
          "Perpetuals Platforms"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/34188/large/jup.png?1704266489"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN/pools",
      "fetchedAt": "2026-12-12T14:52:58.500Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "C8Gr6AUuq9hEdSYJzoEpNcdjpojPZwqG5MtQbeouNNwg",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1354928.6695,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "C1MgLojNLWBKADvu9BHdtgzz1oZX4dZ5zGdGcgvvW8Wz",
            "name": "JUP / SOL",
            "dex": "orca",
            "reserve_in_usd": 413765.0462,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "Et6HnPjetV8AzmxNAfzKJ6ax5VM82ZB7phY465Ns5iZW",
            "name": "JUP / USDC",
            "dex": "zerofi",
            "reserve_in_usd": 56831.9097,
            "pool_created_at": "2026-06-16T00:25:35Z"
          },
          {
            "address": "2QrWsSWrGvoAqkDC5XSGqjS752RWLaopqAaGrbugSxBL",
            "name": "JUP / JitoSOL",
            "dex": "meteora",
            "reserve_in_usd": 291643.1718,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "HfgjZDmexhFVD28Vkb1NbQwWeXP3uDcVTLPjSGHmRHhL",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 169780.8464,
            "pool_created_at": "2024-05-27T22:12:00Z"
          },
          {
            "address": "HdsFGjjY46twFKjqHqUyT2bnRS4XCo1HaExts5CSNprU",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 158758.2353,
            "pool_created_at": "2024-04-24T11:12:00Z"
          },
          {
            "address": "EZVkeboWeXygtq8LMyENHyXdF5wpYrtExRNH9UwB1qYw",
            "name": "JUP / SOL 0.05%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 38175.7494,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "4Ui9QdDNuUaAGqCPcDSp191QrixLzQiLxJ1Gnqvz3szP",
            "name": "JUP / USDC",
            "dex": "orca",
            "reserve_in_usd": 37360.9254,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "3xNGdc58axYtrJ64STQz5TrdQWVtWHLR888iRBbWZnEe",
            "name": "MET / JUP",
            "dex": "meteora",
            "reserve_in_usd": 111527.0087,
            "pool_created_at": "2025-10-25T12:43:00Z"
          },
          {
            "address": "Eio6hAieGTAmKgfvbEfbnXke6o5kfEd74tqHm2Z9SFjf",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 17116.1983,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "6cDtJkcJKFEsGDhptmgvy3XtbwyRqnW3GoGcmnwVzJ7U",
            "name": "JUP / bSOL",
            "dex": "meteora",
            "reserve_in_usd": 154108.1954,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BhQEFZCRnWKQ21LEt4DUby7fKynfmLVJcNjfHNqjEF61",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 12092.8551,
            "pool_created_at": "2024-05-21T15:22:00Z"
          },
          {
            "address": "EoFtFBgdBXzKeqZc5dtYGvnKicWEvfEZGTZQM9eFTJ6b",
            "name": "MET / JUP",
            "dex": "meteora",
            "reserve_in_usd": 24049.3888,
            "pool_created_at": "2025-10-28T04:02:00Z"
          },
          {
            "address": "9ZpFyuMaHjSbM8feuarrWf4VZN2gmLxtwEc3e471n1KN",
            "name": "JUP / RAY 0.25%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 13253.0737,
            "pool_created_at": "2024-02-23T20:00:01Z"
          },
          {
            "address": "4hptCQyCk84r9S56WiB8SdPY3kvne7oU4CsQf4pAF6AE",
            "name": "STONKB / JUP",
            "dex": "raydium",
            "reserve_in_usd": 28273.6171,
            "pool_created_at": "2026-09-15T21:30:05Z"
          },
          {
            "address": "6sT1fW2omQZxvUVnfrqSULdrauZ7tGDgdBcZcZF3Fu73",
            "name": "USDC / JUP",
            "dex": "meteora",
            "reserve_in_usd": 7699.6625,
            "pool_created_at": "2024-07-06T18:03:51Z"
          },
          {
            "address": "3v2am7LrJD3Vc3XN6b6gH8whQqXbR3u2La3N4BdCzxu3",
            "name": "JUP / PYTH 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 30592.444,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "AUgbdzNob9S8MiVHm4Qruqz3VsZGoqtMZnSzv45juDbL",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 77667.1046,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BdFK8v9bVSe9pSXSdGZfL4pzjRpeSyfrkePGiM1cZEdt",
            "name": "JUPCAT / JUP",
            "dex": "raydium",
            "reserve_in_usd": 24964.7532,
            "pool_created_at": "2026-09-06T10:16:53Z"
          },
          {
            "address": "7qt1qBnQ5CNNpMH1no6jYAzuyazP5QWXsUZB7dot5kga",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 9169.511,
            "pool_created_at": "2026-05-01T00:01:12Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:52:59.270Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 3031758.3661,
        "turnover": 0.05190256876723684,
        "watchlist_users": 139039,
        "top10_pct": 64.7106,
        "gt_score": 89.6103896103896,
        "return_30d_pct": -23.78272301378305,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 6.343448498498958,
        "mc_fdv": 0.48,
        "history_days": 1047,
        "score": 80,
        "peer_category": "Decentralized Exchange (DEX)",
        "peer_count": 20,
        "peer_median_market_cap_usd": 177110336,
        "peer_median_return_30d_pct": -34.57215,
        "coin_rank_in_category": 5
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=decentralized-exchange&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:00.219Z",
      "data": {
        "category_id": "decentralized-exchange",
        "category_name": "Decentralized Exchange (DEX)",
        "listed": 50,
        "coin_rank_in_category": 5,
        "peers": [
          {
            "id": "hyperliquid",
            "symbol": "hype",
            "market_cap": 14324614357,
            "price_change_percentage_30d": -14.5883
          },
          {
            "id": "uniswap",
            "symbol": "uni",
            "market_cap": 2302350324,
            "price_change_percentage_30d": -37.3857
          },
          {
            "id": "aster-2",
            "symbol": "aster",
            "market_cap": 990700363,
            "price_change_percentage_30d": -40.5641
          },
          {
            "id": "pump-fun",
            "symbol": "pump",
            "market_cap": 814777494,
            "price_change_percentage_30d": -31.3663
          },
          {
            "id": "lighter",
            "symbol": "lit",
            "market_cap": 487054217,
            "price_change_percentage_30d": -37.9362
          },
          {
            "id": "pancakeswap-token",
            "symbol": "cake",
            "market_cap": 477594417,
            "price_change_percentage_30d": -22.8474
          },
          {
            "id": "raydium",
            "symbol": "ray",
            "market_cap": 302918045,
            "price_change_percentage_30d": -29.0628
          },
          {
            "id": "aero",
            "symbol": "aero",
            "market_cap": 269642025,
            "price_change_percentage_30d": -35.0537
          },
          {
            "id": "curve-dao-token",
            "symbol": "crv",
            "market_cap": 201530673,
            "price_change_percentage_30d": -46.3001
          },
          {
            "id": "gnosis",
            "symbol": "gno",
            "market_cap": 192124222,
            "price_change_percentage_30d": -33.2875
          },
          {
            "id": "pendle",
            "symbol": "pendle",
            "market_cap": 162096450,
            "price_change_percentage_30d": -37.768
          },
          {
            "id": "falcon-finance-ff",
            "symbol": "ff",
            "market_cap": 161289162,
            "price_change_percentage_30d": -48.8312
          },
          {
            "id": "thorchain",
            "symbol": "rune",
            "market_cap": 144822652,
            "price_change_percentage_30d": -25.9768
          },
          {
            "id": "o1-exchange",
            "symbol": "o",
            "market_cap": 111659763,
            "price_change_percentage_30d": 47.1489
          },
          {
            "id": "meteora",
            "symbol": "met",
            "market_cap": 91525683,
            "price_change_percentage_30d": -44.0753
          },
          {
            "id": "1inch",
            "symbol": "1inch",
            "market_cap": 68393623,
            "price_change_percentage_30d": -34.115
          },
          {
            "id": "havven",
            "symbol": "snx",
            "market_cap": 67669699,
            "price_change_percentage_30d": -27.2432
          },
          {
            "id": "orca",
            "symbol": "orca",
            "market_cap": 62292422,
            "price_change_percentage_30d": -16.9968
          },
          {
            "id": "edgex",
            "symbol": "edge",
            "market_cap": 60201060,
            "price_change_percentage_30d": -50.6202
          },
          {
            "id": "aerodrome-finance",
            "symbol": "aero",
            "market_cap": 57076593,
            "price_change_percentage_30d": -35.0293
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=jupiter-exchange-solana",
      "evidenceId": "E1",
      "ok": true,
      "ms": 304
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id jupiter-exchange-solana",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 788,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 13
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      "evidenceId": "E3",
      "ok": true,
      "ms": 299
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=jupiter-exchange-solana points=1048",
      "evidenceId": "E4",
      "ok": true,
      "ms": 395
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      "evidenceId": "E5",
      "ok": true,
      "ms": 613
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 620
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 770,
      "detail": "gemini-3.5-flash-lite · answer (80 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 80, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 534,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=decentralized-exchange peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 415
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1051,
      "detail": "gemini-3.5-flash-lite · answer (633 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2379,
      "detail": "gemini-3.5-flash-lite · answer (2398 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: $3,031,758.36",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: cites no evidence id",
      "ok": false
    }
  ],
  "hash": "ecee900fcdeaaca4ca9ac956a868bfd8455914e84f85238ee60e2427ece8352a",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 6870
}
```

</details>

### PONKE (`ponke`): Healthy 90.0, burned mint authority

HTTP 200, wall time 7.0 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "ponke",
  "asOf": "2026-12-12T14:53:03.707Z",
  "coin": {
    "coinId": "ponke",
    "mint": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
    "name": "PONKE",
    "symbol": "PONKE",
    "image": "https://coin-images.coingecko.com/coins/images/33929/small/ponke-logo.png?1747200908",
    "categories": [
      "Solana Ecosystem",
      "Meme",
      "Base Ecosystem",
      "Solana Meme",
      "Base Meme",
      "Made in USA",
      "Base Native"
    ],
    "priceUsd": 0.01446172,
    "marketCapUsd": 8047786
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 1087961.9582000002,
      "display": "$1.09M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $1,087,961.96, which meets the requirement for the maximum score of 100 as pool reserves are >= $1,000,000 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.5226415066205786,
      "display": "0.5226",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover is 0.523, falling within the healthy 0.01 to 1.0 range for trading activity (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 147705,
      "display": "147,705",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention stands at 147,705 watchlist users, easily surpassing the 100,000 threshold for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "11111111111111111111111111111111",
      "display": "burned (1111…1111)",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority is burned to address 11,111,111,111,111,112,000,000,000,000,000, successfully achieving a score of 100 (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority is revoked, securing a full score of 100 (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 50.2925,
      "display": "50.29%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 50.29%, which exceeds the 50% limit and results in a score of 0 (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 80.25974025974025,
      "display": "80.3",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 80.3, satisfying the requirement of being >= 70 for a score of 100 (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 20.85697918538488,
      "display": "+20.9 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is +20.9 pp, outperforming the benchmark and earning a score of 100 (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV ratio is 1.00, meeting the criteria of >= 0.8 for the top score (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1085,
      "display": "1,085 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history equals 1,085 days, well above the 365-day threshold for a score of 100 (E4, E-calc)."
    }
  ],
  "score": 90,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "PONKE has a market capitalization of $8.05M, which is below the category median of $151.97M among Meme peers.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Over the last 30 days, PONKE recorded a price change of -6.94%, compared to the peer median of -27.09%.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "PONKE maintains a fully diluted valuation of $8.05M and a market cap to FDV ratio of 1.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "PONKE's top 10 holders concentrate 50.29% of the supply.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "Despite strong liquidity and established history, the token exhibits centralization risk with the top-10 holders controlling 50.29% of the supply, slightly exceeding the 50% threshold and resulting in a zero score for holder concentration (E5, E-calc). High concentration among a small group of wallets leaves the token vulnerable to coordinated selling pressure or sudden liquidity withdrawal, posing a latent risk to market stability.",
  "selfChecks": [
    "Verify the mint and freeze authority status on Solana block explorers like Solscan using the mint address 5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC.",
    "Check the top-10 holder distribution on a block explorer to confirm the 50.29% concentration figure (E5, E-calc).",
    "Inspect the liquidity depth and GeckoTerminal trust score on GeckoTerminal for the corresponding pool pairs.",
    "Review historical price data and age of the token to confirm the 1,085 days of price history (E4, E-calc)."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The token's trading activity shows a turnover of 0.522641, backed by a total volume of $4206107.",
      "why": "numbers not found in cited evidence: 0.522641"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": false,
      "detail": "CoinGecko reports \"yes\", Solana RPC reports 11111111111111111111111111111111 (burn address, no one can sign for it); mismatch, the RPC value is used"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/ponke",
      "fetchedAt": "2026-12-12T14:53:04.081Z",
      "data": {
        "id": "ponke",
        "symbol": "ponke",
        "name": "PONKE",
        "image": "https://coin-images.coingecko.com/coins/images/33929/small/ponke-logo.png?1747200908",
        "categories": [
          "Solana Ecosystem",
          "Meme",
          "Base Ecosystem",
          "Solana Meme",
          "Base Meme",
          "Made in USA",
          "Base Native"
        ],
        "platforms": {
          "solana": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
          "base": "0x4a0c64af541439898448659aedcec8e8e819fc53"
        },
        "watchlist_portfolio_users": 147705,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.01446172,
          "market_cap_usd": 8047786,
          "fully_diluted_valuation_usd": 8047786,
          "total_volume_usd": 4206107,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -6.94396
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:04.907Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:05.100Z",
      "data": {
        "mintAuthority": "11111111111111111111111111111111",
        "freezeAuthority": null,
        "supply": "555531735540472700",
        "decimals": 9,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/ponke/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:05.347Z",
      "data": {
        "length": 1086,
        "first": [
          1703376000000,
          0.03231662225053103
        ],
        "at30": [
          1794441600000,
          0.016000964428214623
        ],
        "last": [
          1797087110000,
          0.014517804261205015
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC/info",
      "fetchedAt": "2026-12-12T14:53:05.369Z",
      "data": {
        "address": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
        "name": "Ponke",
        "symbol": "PONKE",
        "coingecko_coin_id": "ponke",
        "gt_score": 80.25974025974025,
        "gt_score_details": {
          "pool": 74.286,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 75
        },
        "mint_authority": "yes",
        "freeze_authority": "no",
        "holders": {
          "count": 68128,
          "distribution_percentage": {
            "top_10": "50.2925",
            "11_20": "11.9093",
            "21_40": "8.7179",
            "rest": "29.0803"
          },
          "last_updated": "2026-12-12T14:51:17Z"
        },
        "categories": [
          "Animal",
          "Bonk Flippers",
          "Tiktok Memes"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/33929/large/ponke-logo.png?1747200908"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC/pools",
      "fetchedAt": "2026-12-12T14:53:05.489Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "5uTwG3y3F5cx4YkodgTjWEHDrX5HDKZ5bZZ72x8eQ6zE",
            "name": "PONKE / SOL",
            "dex": "raydium",
            "reserve_in_usd": 906623.8168,
            "pool_created_at": "2023-12-24T04:10:28Z"
          },
          {
            "address": "DMKDcQ7Bi3gKNLYPb8Gn3hkTKfUcghVz2xafET2Mttn5",
            "name": "PONKE / Coinomi",
            "dex": "orca",
            "reserve_in_usd": 15113.3266,
            "pool_created_at": "2025-11-21T11:47:41Z"
          },
          {
            "address": "9tYh2MMC7vtAeKnCta6ZHjYrsYnXDPdgLWFaR8NeQVeL",
            "name": "seige / PONKE",
            "dex": "raydium-clmm",
            "reserve_in_usd": 18814.5664,
            "pool_created_at": "2026-05-11T18:45:37Z"
          },
          {
            "address": "CeNoKCBoX2QTUDhEyX3cXjKFocwvEspzzan15QgNVEe4",
            "name": "PONKE / SOL",
            "dex": "orca",
            "reserve_in_usd": 1757.9342,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "4ZiyQXhXVjz8Sx5ZGkPgBNsvNJf6DRuDtEhMj7wHmU4b",
            "name": "EGG / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 633.9642,
            "pool_created_at": "2025-07-03T10:13:46Z"
          },
          {
            "address": "esM8m5xkf85uxWkEJYd4i43hrzr6KEp6KnySLCY4ZJ8",
            "name": "PONKE / MOODENG",
            "dex": "raydium-clmm",
            "reserve_in_usd": 749.7858,
            "pool_created_at": "2024-11-26T13:40:00Z"
          },
          {
            "address": "3MNmufq5CGkENix9QAzNRPexbKULKnfQqxck5Zwj8pgT",
            "name": "Rich / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 469.8125,
            "pool_created_at": "2024-05-24T03:24:00Z"
          },
          {
            "address": "CsJTG4mospaCYvwQghmL5SAqh8YUkBw6YyzBrbfvTDSN",
            "name": "PONKE / USDC",
            "dex": "orca",
            "reserve_in_usd": 405.0239,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "ugLKM4nwEK5PKD9HqH8Mef3cxuLqEyhQdnJkcBnmbTf",
            "name": "BURN / PONKE",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 416.8438,
            "pool_created_at": "2026-10-21T13:01:02Z"
          },
          {
            "address": "56GZu9NNe2wBJQZ1HJz2rBvMQrvw4Vqode99hKZxBspx",
            "name": "PONKE / SOL",
            "dex": "orca",
            "reserve_in_usd": 446.7234,
            "pool_created_at": "2023-12-26T21:13:02Z"
          },
          {
            "address": "2RajC8tUAXq5As2dWs9oHaQMMBWQXZhKBfLcPnpw86TL",
            "name": "PONKE / SOL",
            "dex": "meteora",
            "reserve_in_usd": 179.9989,
            "pool_created_at": "2024-04-18T18:28:00Z"
          },
          {
            "address": "EptBeQ14QffPBBQ9u1z6o8dTtETKohKopScTYe2aQoHt",
            "name": "PONKE / $WIF",
            "dex": "orca",
            "reserve_in_usd": 76.9478,
            "pool_created_at": "2024-04-17T17:56:00Z"
          },
          {
            "address": "EE53eodBHE4NQbdWVfZuRyh7S1egU6EhFaAR2mFhruu4",
            "name": "CORN / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 68.1768,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "A5XGF2dxRtxoTs7Y4Ckmgsxp7hLJxvn1pS7wqUm3F41",
            "name": "PONKE / Bonk",
            "dex": "orca",
            "reserve_in_usd": 57.3772,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "5vsPBgbQLGaJLRyjoAfQ89aGaGCUDZvEkPnsf2XSKMAS",
            "name": "WYNN / PONKE",
            "dex": "orca",
            "reserve_in_usd": 0.867,
            "pool_created_at": "2024-03-27T13:07:18Z"
          },
          {
            "address": "4Ye54CW66Lr1vKavRx3B2g1Atd8iE5QxJfrUCkHGJ2GP",
            "name": "TEA / PONKE",
            "dex": "raydium",
            "reserve_in_usd": 0.2197,
            "pool_created_at": "2024-07-11T14:26:00Z"
          },
          {
            "address": "AKnQMzJ1ZG2F53uyvTnQLfrESkWNVVMRin4DHV1KMAoX",
            "name": "BILL / PONKE",
            "dex": "orca",
            "reserve_in_usd": 102674.1304,
            "pool_created_at": "2024-07-22T14:27:01Z"
          },
          {
            "address": "j3XujK2kdwZsyGfi37NHCYyJC4cBUBLfLDmDzm9Fxtp",
            "name": "$RE / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 29795.2095,
            "pool_created_at": "2024-07-13T23:37:26Z"
          },
          {
            "address": "GXXvjm43rAzSMZXncvhxuUwtumYLg5X9z9kC4QkWAYyr",
            "name": "PONKE / SOL 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 3245.4843,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "D7NBS5giN1f8aQ4EvF481wmfaWqa9eRnWz3wM6H9bpNe",
            "name": "PONKE / USDT",
            "dex": "meteora",
            "reserve_in_usd": 6431.749,
            "pool_created_at": "2024-05-20T19:42:00Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:06.155Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 1087961.9582000002,
        "turnover": 0.5226415066205786,
        "watchlist_users": 147705,
        "top10_pct": 50.2925,
        "gt_score": 80.25974025974025,
        "return_30d_pct": -9.269192326897125,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 20.85697918538488,
        "mc_fdv": 1,
        "history_days": 1085,
        "score": 90,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 151966857.5,
        "peer_median_return_30d_pct": -27.09365,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:07.213Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "bonk",
            "symbol": "bonk",
            "market_cap": 166980893,
            "price_change_percentage_30d": -28.3144
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "dogwifcoin",
            "symbol": "wif",
            "market_cap": 113701593,
            "price_change_percentage_30d": -25.3666
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=ponke",
      "evidenceId": "E1",
      "ok": true,
      "ms": 374
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id ponke",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 809,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 17
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
      "evidenceId": "E3",
      "ok": true,
      "ms": 198
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=ponke points=1086",
      "evidenceId": "E4",
      "ok": true,
      "ms": 457
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
      "evidenceId": "E5",
      "ok": true,
      "ms": 474
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 589
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 665,
      "detail": "gemini-3.5-flash-lite · answer (49 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 90, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1058,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1305,
      "detail": "gemini-3.5-flash-lite · answer (944 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 0.522641",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2183,
      "detail": "gemini-3.5-flash-lite · answer (2235 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    }
  ],
  "hash": "2515d2d7b4fce5d014177a4bec35e249c04967017f7f3ac8be7ffc308aa0613a",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 6995
}
```

</details>

### Quantum Pepe (mint): Caution 40.0, deterministic mode

HTTP 200, wall time 3.1 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "deterministic",
  "agentsRun": [],
  "query": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
  "asOf": "2026-12-12T14:53:10.730Z",
  "coin": {
    "coinId": "quantum-pepe",
    "mint": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
    "name": "Quantum Pepe",
    "symbol": "QEPE",
    "image": "https://coin-images.coingecko.com/coins/images/102180650/small/sw0fw9thlxak2tzzevt84bio2smz.?1796974878",
    "categories": [
      "Solana Ecosystem"
    ],
    "priceUsd": 0.00023441,
    "marketCapUsd": 0
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 138461.1223,
      "display": "$138.46K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $138.46K, which scores 50 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 31,
      "display": "31",
      "score": 0,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention (watchlist users) is 31, which scores 0 under the rule \"100 if >= 100,000; 50 if >= 10,000; 0 below\" (E2, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E4, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E4, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 30.3054,
      "display": "30.31%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 30.31%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 73.0909090909091,
      "display": "73.1",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 73.1, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E5",
        "E3"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 0,
      "display": "0.00",
      "score": 0,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV is 0.00, which scores 0 under the rule \"100 if >= 0.8; 50 if >= 0.5; 0 below\" (E2, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 2,
      "display": "2 days",
      "score": 0,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history is 2 days, which scores 0 under the rule \"100 if >= 365 days; 50 if >= 90 days; 0 below\" (E5, E-calc)."
    }
  ],
  "score": 40,
  "outlook": "Caution",
  "knockout": false,
  "findings": [
    {
      "text": "Its market cap of $0.00 is below the median of 20 category peers, $2.50B.",
      "evidenceIds": [
        "E2",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $138.46K in reserves in total.",
      "evidenceIds": [
        "E6",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 30.31% of the supply.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "CoinGecko has 2 days of daily price history for it.",
      "evidenceIds": [
        "E5",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 40 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, D2d geckoterminal trust score, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure.",
    "Read the CoinGecko page (https://www.coingecko.com/en/coins/quantum-pepe) for the token unlock schedule and supply details."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL/info",
      "fetchedAt": "2026-12-12T14:53:11.336Z",
      "data": {
        "address": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
        "name": "Quantum Pepe",
        "symbol": "QEPE",
        "coingecko_coin_id": "quantum-pepe",
        "gt_score": 73.0909090909091,
        "gt_score_details": {
          "pool": 65.714,
          "transaction": 64,
          "creation": 0,
          "info": 100,
          "holders": 78.75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 3440,
          "distribution_percentage": {
            "top_10": "30.3054",
            "11_20": "10.0445",
            "21_40": "12.4064",
            "rest": "47.2437"
          },
          "last_updated": "2026-12-12T14:51:57Z"
        },
        "categories": [
          "Pepe"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/102180650/large/sw0fw9thlxak2tzzevt84bio2smz.?1796974878"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/quantum-pepe",
      "fetchedAt": "2026-12-12T14:53:11.700Z",
      "data": {
        "id": "quantum-pepe",
        "symbol": "qepe",
        "name": "Quantum Pepe",
        "image": "https://coin-images.coingecko.com/coins/images/102180650/small/sw0fw9thlxak2tzzevt84bio2smz.?1796974878",
        "categories": [
          "Solana Ecosystem"
        ],
        "platforms": {
          "solana": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL"
        },
        "watchlist_portfolio_users": 31,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.00023441,
          "market_cap_usd": 0,
          "fully_diluted_valuation_usd": 226485,
          "total_volume_usd": 512311,
          "market_cap_fdv_ratio": 0,
          "price_change_percentage_30d": null
        }
      }
    },
    {
      "id": "E3",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:12.207Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E4",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:12.380Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "966047367678408",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/quantum-pepe/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:12.573Z",
      "data": {
        "length": 3,
        "first": [
          1796947200000,
          0.00027882196719297334
        ],
        "at30": null,
        "last": [
          1797087120000,
          0.00023425185277627824
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL/pools",
      "fetchedAt": "2026-12-12T14:53:12.753Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "ctAdHpqLb6XFdKMjhKHRnv28uP6pe3f66ABUDv7CKhG",
            "name": "QEPE / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 51738.0409,
            "pool_created_at": "2026-12-09T23:20:45Z"
          },
          {
            "address": "5VwtPKDteHUsxxMo51Jv7gKY62LkR5ufKjUEvhNoM4Wk",
            "name": "QEPE / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3749.2057,
            "pool_created_at": "2026-12-10T00:50:42Z"
          },
          {
            "address": "3DSA2Pq1WGqwriSsB12SjqhhFpnHqBu7y1G22NRz8cRh",
            "name": "SHRINCS / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4881.695,
            "pool_created_at": "2026-12-10T00:14:10Z"
          },
          {
            "address": "67cxm9wGMsUxkqrZRBTWVaWi1vgc7MXpcDzWboMqMasq",
            "name": "QOBO / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 606.6359,
            "pool_created_at": "2026-12-10T03:17:08Z"
          },
          {
            "address": "AV9GHPGXpGz4hGPbW7TJRecmcxviugMchFRx4NbMopgu",
            "name": "QINU / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 878.9215,
            "pool_created_at": "2026-12-10T03:05:23Z"
          },
          {
            "address": "BBFh6dyzpsjZfHXniasio2vu5iryHRT2hcPijKCe1LYM",
            "name": "Qoge / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 985.9495,
            "pool_created_at": "2026-12-10T00:55:24Z"
          },
          {
            "address": "C4tRHC3pLHDvNBFdVhN4fxV61UcLhcQ1urx9DKjMguhJ",
            "name": "QEPTTC / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 1881.3609,
            "pool_created_at": "2026-12-12T08:24:42Z"
          },
          {
            "address": "9tmaPUEzE3wcnoXWwc91Pi4ihxjaCouW2nKArS27xxHJ",
            "name": "Qork / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4365.5891,
            "pool_created_at": "2026-12-09T23:40:56Z"
          },
          {
            "address": "8TL9WYFNGYnSTL5uVxCbFNPYofPB4qsdwdLyhZwcEt6T",
            "name": "qFROG / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4172.2878,
            "pool_created_at": "2026-12-09T23:30:25Z"
          },
          {
            "address": "Cvi5dVnawELnDPCScHVMr66VhrDnQbpcR615r3aBactB",
            "name": "QMICKEY / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 3148.1024,
            "pool_created_at": "2026-12-09T23:55:27Z"
          },
          {
            "address": "4pyF3i3yvwxpU74t8iEFHsaWyUqbtbd8kiB4nsS4q7VE",
            "name": "QEPE / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 331.4384,
            "pool_created_at": "2026-12-10T02:49:59Z"
          },
          {
            "address": "HfwEfba1zDN1rz7DrpF43WRfBGrqdTEDJWr7tAr2AYXb",
            "name": "QALPACA / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 563.7886,
            "pool_created_at": "2026-12-10T04:10:57Z"
          },
          {
            "address": "AUrx9q6WDtFo1rkgjYpAQgmcV59vchwD5jYcHRx7rZ69",
            "name": "QEPE / USDC",
            "dex": "raydium-clmm",
            "reserve_in_usd": 2.2396,
            "pool_created_at": "2026-12-10T03:38:21Z"
          },
          {
            "address": "E4MswFPbJLrPyhsHiPteA7ZCtB2N3qKQVJht8v7cqRtv",
            "name": "PEPE / QEPE",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 1.1069,
            "pool_created_at": "2026-12-10T03:13:49Z"
          },
          {
            "address": "Gqw22qTVPn5ckNSQcDhLAb35qF62MT5mVDD1yRSCPp7y",
            "name": "QEPE / SOL",
            "dex": "pumpswap",
            "reserve_in_usd": 0.0058,
            "pool_created_at": "2026-12-11T11:13:43Z"
          },
          {
            "address": "Dc5nyJUT8hZ9c7W97fmaQD3hoKzaNFyrTkX4i1fDnPuE",
            "name": "tony90chud / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 17445.3783,
            "pool_created_at": "2026-12-09T23:51:47Z"
          },
          {
            "address": "Ek4buhEXrxqu3ajeBQgtLS2SH9HQ3MDszaeypDxkDp1S",
            "name": "qFWOG / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 14298.0609,
            "pool_created_at": "2026-12-09T23:50:18Z"
          },
          {
            "address": "8AJKqEox1oWNi5bPery56nqdJLEttce7DdX3H3CAS3Nq",
            "name": "qINU / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 10035.0376,
            "pool_created_at": "2026-12-09T23:34:15Z"
          },
          {
            "address": "9SzwZQBJzZhTVSGyP2AnPDCVS4CLXZHYd4qWp2giz7xW",
            "name": "Pep / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 9812.8569,
            "pool_created_at": "2026-12-09T23:34:01Z"
          },
          {
            "address": "4QPiXarXjnGzRnappHG7YVMabe9XExrv9YrxYGi1hMpv",
            "name": "QOIN / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 9563.4206,
            "pool_created_at": "2026-12-10T00:15:46Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:12.754Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 138461.1223,
        "watchlist_users": 31,
        "top10_pct": 30.3054,
        "gt_score": 73.0909090909091,
        "mc_fdv": 0,
        "history_days": 2,
        "score": 40,
        "peer_category": "Solana Ecosystem",
        "peer_count": 20,
        "peer_median_market_cap_usd": 2504022089.5,
        "peer_median_return_30d_pct": 0.00405,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:13.612Z",
      "data": {
        "category_id": "solana-ecosystem",
        "category_name": "Solana Ecosystem",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "tether",
            "symbol": "usdt",
            "market_cap": 171833308339,
            "price_change_percentage_30d": 0.0747
          },
          {
            "id": "usd-coin",
            "symbol": "usdc",
            "market_cap": 69734514572,
            "price_change_percentage_30d": 0.0371
          },
          {
            "id": "solana",
            "symbol": "sol",
            "market_cap": 34563709482,
            "price_change_percentage_30d": -29.4369
          },
          {
            "id": "usds",
            "symbol": "usds",
            "market_cap": 7141577946,
            "price_change_percentage_30d": 0.0169
          },
          {
            "id": "wrapped-bitcoin",
            "symbol": "wbtc",
            "market_cap": 5648212221,
            "price_change_percentage_30d": -34.3166
          },
          {
            "id": "chainlink",
            "symbol": "link",
            "market_cap": 5538329203,
            "price_change_percentage_30d": -28.0276
          },
          {
            "id": "coinbase-wrapped-btc",
            "symbol": "cbbtc",
            "market_cap": 5137491758,
            "price_change_percentage_30d": -34.3274
          },
          {
            "id": "ethena-usde",
            "symbol": "usde",
            "market_cap": 4695136093,
            "price_change_percentage_30d": 0.0763
          },
          {
            "id": "global-dollar",
            "symbol": "usdg",
            "market_cap": 2537954055,
            "price_change_percentage_30d": 0.0053
          },
          {
            "id": "hashnote-usyc",
            "symbol": "usyc",
            "market_cap": 2521087262,
            "price_change_percentage_30d": 0.3203
          },
          {
            "id": "paypal-usd",
            "symbol": "pyusd",
            "market_cap": 2486956917,
            "price_change_percentage_30d": 0.0228
          },
          {
            "id": "ondo-us-dollar-yield",
            "symbol": "usdy",
            "market_cap": 2362342168,
            "price_change_percentage_30d": 0.2165
          },
          {
            "id": "blackrock-usd-institutional-digital-liquidity-fund",
            "symbol": "buidl",
            "market_cap": 2084397349,
            "price_change_percentage_30d": 0
          },
          {
            "id": "usd1-wlfi",
            "symbol": "usd1",
            "market_cap": 2077573476,
            "price_change_percentage_30d": 0.0934
          },
          {
            "id": "pax-gold",
            "symbol": "paxg",
            "market_cap": 1620947797,
            "price_change_percentage_30d": -5.7733
          },
          {
            "id": "open-usd",
            "symbol": "ousd",
            "market_cap": 1497735342,
            "price_change_percentage_30d": -0.0715
          },
          {
            "id": "aave",
            "symbol": "aave",
            "market_cap": 1367733752,
            "price_change_percentage_30d": -22.1991
          },
          {
            "id": "ethena",
            "symbol": "ena",
            "market_cap": 1360061700,
            "price_change_percentage_30d": -29.1188
          },
          {
            "id": "usdgo",
            "symbol": "usdgo",
            "market_cap": 1127532401,
            "price_change_percentage_30d": 0.0028
          },
          {
            "id": "ethena-staked-usde",
            "symbol": "susde",
            "market_cap": 873820922,
            "price_change_percentage_30d": 0.4721
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
      "evidenceId": "E1",
      "ok": true,
      "ms": 606
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=quantum-pepe",
      "evidenceId": "E2",
      "ok": true,
      "ms": 364
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint resolved to CoinGecko coin quantum-pepe",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A1: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E3",
      "ok": true,
      "ms": 4
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
      "evidenceId": "E4",
      "ok": true,
      "ms": 174
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=quantum-pepe points=3",
      "evidenceId": "E5",
      "ok": true,
      "ms": 370
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 549
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 40, rating Caution",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=solana-ecosystem peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 858
    }
  ],
  "hash": "9fbc236eb71e9ff4f5565b647cc768ea80bbfec703506055177c263d5f5c682d",
  "attribution": "Powered by CoinGecko API",
  "durationMs": 2946
}
```

</details>

### Trump Accounts (mint): Risky 35.0, onchain data only

HTTP 200, wall time 7.3 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "partial",
  "agentsRun": [
    "A1",
    "A2"
  ],
  "query": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
  "asOf": "2026-12-12T09:51:27.693Z",
  "coin": {
    "coinId": null,
    "mint": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
    "name": "Trump Accounts",
    "symbol": "TA",
    "image": "https://assets.geckoterminal.com/vr6g3t4rhn0d89fub9r8rg94q60h",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 76412.18809999998,
      "display": "$76.41K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $76.41K, which scores 0 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 26.8033,
      "display": "26.80%",
      "score": 100,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 26.80%, which scores 100 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 63.24545454545455,
      "display": "63.2",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 63.2, which scores 50 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 35,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "Liquidity for the asset is currently recorded at 76412.18809999998 USD.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders control 26.8033 percent of the total supply.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $76.41K in reserves in total.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 35 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, D2c top-10 holder share, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1a liquidity depth, D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The coin's health score is 35, which is significantly lower than its governance and transparency score of 63.24545454545455.",
      "why": "numbers not found in cited evidence: 63.24545454545455"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU/info",
      "fetchedAt": "2026-12-12T09:51:28.100Z",
      "data": {
        "address": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
        "name": "Trump Accounts",
        "symbol": "TA",
        "coingecko_coin_id": null,
        "gt_score": 63.24545454545455,
        "gt_score_details": {
          "pool": 54.286,
          "transaction": 100,
          "creation": 0,
          "info": 40,
          "holders": 66.25
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 3342,
          "distribution_percentage": {
            "top_10": "26.8033",
            "11_20": "10.4564",
            "21_40": "12.7002",
            "rest": "50.0401"
          },
          "last_updated": "2026-12-12T09:49:11Z"
        },
        "categories": [
          "Donald Trump",
          "Us Presidential Election 2024"
        ],
        "image_url": "https://assets.geckoterminal.com/vr6g3t4rhn0d89fub9r8rg94q60h"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:29.534Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:29.737Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "951167799550981",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU/pools",
      "fetchedAt": "2026-12-12T09:51:29.958Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "45YzTFoNHrkgvg2UDmCGGALhYcarVXutu3C3Y4bwBkWX",
            "name": "TA / SOL",
            "dex": "pumpswap",
            "reserve_in_usd": 38092.4369,
            "pool_created_at": "2026-12-11T21:16:45Z"
          },
          {
            "address": "43w1KFYb9A9tHBJCvWTEvbaTYMgmxHqTcSitWv2kHtwT",
            "name": "TA / SOL",
            "dex": "meteora",
            "reserve_in_usd": 4417.607,
            "pool_created_at": "2026-12-11T21:55:23Z"
          },
          {
            "address": "3hE5eQLUH7wbJpCyMFW2UbKWnp7sEdKpCtjdNVue1Hdm",
            "name": "TA / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 6795.6533,
            "pool_created_at": "2026-12-12T01:03:37Z"
          },
          {
            "address": "42LmYa7n7Nn7qF5upEMU2BkuLsehQwH6p9WzHwmL4wen",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1149.2284,
            "pool_created_at": "2026-12-11T21:23:22Z"
          },
          {
            "address": "kdWVEjZ9u84DpmpdFQ3s7S2C2oHUH146NCR4BppbUVd",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1034.4062,
            "pool_created_at": "2026-12-11T21:26:13Z"
          },
          {
            "address": "7MbsF8RuLBszwoJf5SVkxSWdNUFU3HD6CLSkRgB9F3bb",
            "name": "Dream / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2971.5008,
            "pool_created_at": "2026-12-11T21:24:07Z"
          },
          {
            "address": "Ho2kXJFUUJHSQDEhK86K9zh9zMHErwqHXMeTr5qHhEPi",
            "name": "TA / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1317.7671,
            "pool_created_at": "2026-12-11T21:22:23Z"
          },
          {
            "address": "5PdihJqHPNLCYea9s3NmQFFPDqfr4Y3hVH6ywkNcRt9c",
            "name": "babytrump / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1016.7094,
            "pool_created_at": "2026-12-11T21:31:14Z"
          },
          {
            "address": "7dv7JEokh4NGd3EyHXvZvvZUiCKEo9uFB7JJfLYMobKf",
            "name": "TAC / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2211.6223,
            "pool_created_at": "2026-12-11T21:28:44Z"
          },
          {
            "address": "GYCxD9B2Yx8qantVjdrDpJE5qN1fkiceA81NNFdFQ1Xr",
            "name": "LEAP / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2024.6107,
            "pool_created_at": "2026-12-11T21:24:32Z"
          },
          {
            "address": "Co2abKCTjb4MUenfN4KbicGM3M1qUYRGgGYBm1ZZ2gsb",
            "name": "leap / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 491.753,
            "pool_created_at": "2026-12-11T23:46:56Z"
          },
          {
            "address": "AsohjdZPdtRvDd2njdUapU5M5jaBQabyzQRWcVMjG3UF",
            "name": "Trumpcoin / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1302.8299,
            "pool_created_at": "2026-12-11T21:26:04Z"
          },
          {
            "address": "EjKZfEmiTA4g7zGV2DVRyLBSdnxw8XxQbUBPYLdVhet",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 155.4198,
            "pool_created_at": "2026-12-11T23:04:44Z"
          },
          {
            "address": "Fgu6TjYb193iNjqDuViYKTxr1V6oLuzxQFeCuto6FVgd",
            "name": "1000 / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1119.1002,
            "pool_created_at": "2026-12-11T21:36:03Z"
          },
          {
            "address": "5vSg4S1V5vF6e7VfDPjJuxxCySQcC9FtPQP1mtMPdoXD",
            "name": "TI / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1297.0343,
            "pool_created_at": "2026-12-11T23:18:42Z"
          },
          {
            "address": "9GYkkNEBS8haU5Guxe6PuNiz8rrWV8QbAHFZ37x77Zca",
            "name": "530A / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1604.138,
            "pool_created_at": "2026-12-11T21:27:13Z"
          },
          {
            "address": "ZfxNmukdE2KXjZbPCgXQcogCY3FLsqZLDSMZDnrGyTa",
            "name": "TA / SOL",
            "dex": "orca",
            "reserve_in_usd": 51.9953,
            "pool_created_at": "2026-12-12T00:39:24Z"
          },
          {
            "address": "FG6FDquVi9fzhUQqkVgKFpd68aV24uzuhVsj8ZbAAai2",
            "name": "amerinu / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 6497.7304,
            "pool_created_at": "2026-12-11T21:22:05Z"
          },
          {
            "address": "Hy21HTmSfwdtAheC4cB3S4aCCgzzqJRb9hJ25j24cmo1",
            "name": "DREAM / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1716.0364,
            "pool_created_at": "2026-12-11T21:26:35Z"
          },
          {
            "address": "AAz8NLPMHkYnsyimiXMj6NPVot1NeWfSzcmtNnt9u7G9",
            "name": "JACK / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1144.6087,
            "pool_created_at": "2026-12-11T21:46:13Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:31.735Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 76412.18809999998,
        "top10_pct": 26.8033,
        "gt_score": 63.24545454545455,
        "score": 35
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
      "evidenceId": "E1",
      "ok": true,
      "ms": 407
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1427,
      "detail": "gemini-3-flash-preview · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 7
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
      "evidenceId": "E3",
      "ok": true,
      "ms": 204
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 431
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1777,
      "detail": "gemini-3.5-flash-lite · answer (38 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 35, rating Risky",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 924,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1500,
      "detail": "gemini-3-flash-preview · answer (383 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 63.24545454545455",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "template findings",
      "detail": "added 1 code-written findings to reach 3",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A3: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 503; finishing deterministically",
      "ok": false
    }
  ],
  "hash": "6190ac04f99217428ce6f49878843364af1d8cc7d76ac5ba7debc3fa5c3ebf65",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 7155
}
```

</details>

### dogwifhat (`dogwifcoin`): Healthy 95.0, deterministic mode

HTTP 200, wall time 1.4 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "deterministic",
  "agentsRun": [],
  "query": "dogwifcoin",
  "asOf": "2026-12-12T14:53:16.469Z",
  "coin": {
    "coinId": "dogwifcoin",
    "mint": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
    "name": "dogwifhat",
    "symbol": "WIF",
    "image": "https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg?1702499428",
    "categories": [
      "Solana Ecosystem",
      "Meme",
      "Dog-Themed",
      "Solana Meme",
      "GMCI Meme Index",
      "GMCI Index",
      "Unichain Ecosystem"
    ],
    "priceUsd": 0.113806,
    "marketCapUsd": 113675091
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 3412484.2480000015,
      "display": "$3.41M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $3.41M, which scores 100 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.18225022577725494,
      "display": "0.1823",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover (24h volume / market cap) is 0.182, which scores 100 under the rule \"100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading)\" (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 118955,
      "display": "118,955",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention (watchlist users) is 118,955, which scores 100 under the rule \"100 if >= 100,000; 50 if >= 10,000; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 44.8823,
      "display": "44.88%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 44.88%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 84.00000000000001,
      "display": "84.0",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 84.0, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 3.499471977698697,
      "display": "+3.5 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is +3.5 pp, which scores 100 under the rule \"100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp\" (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV is 1.00, which scores 100 under the rule \"100 if >= 0.8; 50 if >= 0.5; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1096,
      "display": "1,096 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history is 1,096 days, which scores 100 under the rule \"100 if >= 365 days; 50 if >= 90 days; 0 below\" (E4, E-calc)."
    }
  ],
  "score": 95,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "dogwifhat ranks #14 by market cap among the coins CoinGecko lists in \"Meme\".",
      "evidenceIds": [
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its market cap of $113.68M is below the median of 20 category peers, $151.97M.",
      "evidenceIds": [
        "E1",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Over 30 days the coin moved -25.0%, better than the peer median of -27.9%.",
      "evidenceIds": [
        "E1",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $3.41M in reserves in total.",
      "evidenceIds": [
        "E6",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 44.88% of the supply.",
      "evidenceIds": [
        "E5",
        "E-calc"
      ]
    },
    {
      "text": "CoinGecko has 1096 days of daily price history for it.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 95 rests on current market data. A coin can lose most of its value quickly even when today's liquidity, attention and history look healthy, and none of these indicators measures the team, the product or token unlocks.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure.",
    "Read the CoinGecko page (https://www.coingecko.com/en/coins/dogwifcoin) for the token unlock schedule and supply details."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/dogwifcoin",
      "fetchedAt": "2026-12-12T14:53:16.969Z",
      "data": {
        "id": "dogwifcoin",
        "symbol": "wif",
        "name": "dogwifhat",
        "image": "https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg?1702499428",
        "categories": [
          "Solana Ecosystem",
          "Meme",
          "Dog-Themed",
          "Solana Meme",
          "GMCI Meme Index",
          "GMCI Index",
          "Unichain Ecosystem"
        ],
        "platforms": {
          "solana": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
          "unichain": "0x97fadb3d000b953360fd011e173f12cddb5d70fa"
        },
        "watchlist_portfolio_users": 118955,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.113806,
          "market_cap_usd": 113675091,
          "fully_diluted_valuation_usd": 113675091,
          "total_volume_usd": 20717311,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -24.95887
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:17.271Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:17.334Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "998836223434312",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/dogwifcoin/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:17.727Z",
      "data": {
        "length": 1097,
        "first": [
          1702425600000,
          0.004696353598508952
        ],
        "at30": [
          1794441600000,
          0.15517690894286462
        ],
        "last": [
          1797087120000,
          0.11385841965159411
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm/info",
      "fetchedAt": "2026-12-12T14:53:17.742Z",
      "data": {
        "address": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
        "name": "dogwifhat",
        "symbol": "$WIF",
        "coingecko_coin_id": "dogwifcoin",
        "gt_score": 84.00000000000001,
        "gt_score_details": {
          "pool": 100,
          "transaction": 64,
          "creation": 100,
          "info": 100,
          "holders": 75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 264919,
          "distribution_percentage": {
            "top_10": "44.8823",
            "11_20": "11.2121",
            "21_40": "13.8883",
            "rest": "30.0173"
          },
          "last_updated": "2026-12-12T14:52:06Z"
        },
        "categories": [
          "With Something",
          "Dog",
          "Animal"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/33566/large/dogwifhat.jpg?1702499428"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm/pools",
      "fetchedAt": "2026-12-12T14:53:17.837Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "EP2ib6dYdEeqD8MfE2ezHCxX3kP3K2eLKkirfPm5eyMx",
            "name": "$WIF / SOL",
            "dex": "raydium",
            "reserve_in_usd": 3253912.6665,
            "pool_created_at": "2023-11-20T20:10:04Z"
          },
          {
            "address": "D6NdKrKNQPmRZCCnG1GqXtF7MMoHB7qR6GU5TkG59Qz1",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 82306.0506,
            "pool_created_at": "2026-05-01T00:00:06Z"
          },
          {
            "address": "6YxMPqMWHVq6NNdfH2cgJFWjK6fwa5KUbixgszauenbP",
            "name": "wifout / $WIF",
            "dex": "raydium",
            "reserve_in_usd": 17680.8938,
            "pool_created_at": "2026-09-15T14:20:58Z"
          },
          {
            "address": "CN8M75cH57DuZNzW5wSUpTXtMrSfXBFScJoQxVCgAXes",
            "name": "$WIF / USDC",
            "dex": "orca",
            "reserve_in_usd": 6780.3461,
            "pool_created_at": "2023-12-10T19:43:03Z"
          },
          {
            "address": "6qgyDW4fHvpTAmfNZvPAuETEbVwRKFVAuuHfNzvEmPkY",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 10563.5394,
            "pool_created_at": "2023-12-11T23:23:03Z"
          },
          {
            "address": "9DiWkYmtqEpMD6JwpZDuhoNCnaSZKY4vycmYCZCfbZJ9",
            "name": "TICK / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2712.1069,
            "pool_created_at": "2026-12-11T17:00:04Z"
          },
          {
            "address": "A6cVoMU1Z7oRi9R774QarVxHUmHPQkxQfYVFGNQuAx2b",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 2430.8623,
            "pool_created_at": "2023-12-15T11:43:02Z"
          },
          {
            "address": "AishPhdJXUHpo3zg2gt5AVfdUg3MPmf8DV8FButvbRJ6",
            "name": "POPCAT / $WIF",
            "dex": "orca",
            "reserve_in_usd": 1912.612,
            "pool_created_at": "2024-08-20T11:15:05Z"
          },
          {
            "address": "5rxahS44QWDXbCvUvTvNyvSdS3NMTi6XEGnULEfQ1Xd4",
            "name": "$WIF / SOL",
            "dex": "meteora",
            "reserve_in_usd": 10558.7567,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "2os1rZFfN3qkr9WyGNXjCKLZ3i4RDGeqjMbRsp72gyia",
            "name": "Chuchu / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2342.5088,
            "pool_created_at": "2026-11-24T14:47:46Z"
          },
          {
            "address": "2h4mDzFMMsniycsTiPuTfif1FjPwXrjYVcDEpKmoGEMV",
            "name": "BURQA / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2475.4266,
            "pool_created_at": "2026-12-12T01:33:41Z"
          },
          {
            "address": "4mMDQ5kG9fFrBSQeedErsUoTBhY5KKnsKWGvenXRTwSy",
            "name": "$WIF / SOL 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 1839.9925,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "D8mqR699iGyKicBWj68bL8D3CX6dNR7Qtah3yGkyPnGz",
            "name": "WIFXMAS / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2443.9404,
            "pool_created_at": "2026-11-22T03:09:26Z"
          },
          {
            "address": "56Ekyu6uBpTna3LR2qkjHjNbDNkCLWK2Lt3uWh7J2R8Z",
            "name": "Bonk / $WIF",
            "dex": "orca",
            "reserve_in_usd": 1559.5709,
            "pool_created_at": "2026-05-01T00:45:07Z"
          },
          {
            "address": "58oVxJHmvQoxL2GTCP9JrAYQt3PLJ8ApQwkZcjgmmSco",
            "name": "$WIF / USDC",
            "dex": "meteora",
            "reserve_in_usd": 2893.0523,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "8Ve9KtGNtLRxCQNAVfkHEP5GRZHjdj6BjB1RQFZewG6V",
            "name": "$WIF / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3714.6952,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "AHHyKvih6HEwSXyp4955CKKfcxd2kCS2dZSJyRPUbMQL",
            "name": "FLY / $WIF",
            "dex": "raydium-clmm",
            "reserve_in_usd": 1001.9887,
            "pool_created_at": "2026-11-17T05:52:00Z"
          },
          {
            "address": "FiPv5JSMvzYHWVtShPcUj9C9oAN4BFrBy1yFzHo2f1M",
            "name": "Coinomi / $WIF",
            "dex": "orca",
            "reserve_in_usd": 2649.907,
            "pool_created_at": "2025-11-21T11:47:41Z"
          },
          {
            "address": "BWB9XA6Gic4iAsaQjX8ssszHLBX8CGurVm4sGWZa2nwb",
            "name": "SC / $WIF",
            "dex": "orca",
            "reserve_in_usd": 2080.8933,
            "pool_created_at": "2024-03-29T20:36:00Z"
          },
          {
            "address": "6SaMkkU1keE64sGWERDsJ84TZLqVCw2J22rzc7n21yzB",
            "name": "DFN / $WIF",
            "dex": "orca",
            "reserve_in_usd": 624.438,
            "pool_created_at": "2026-04-03T20:34:00Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:17.838Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 3412484.2480000015,
        "turnover": 0.18225022577725494,
        "watchlist_users": 118955,
        "top10_pct": 44.8823,
        "gt_score": 84.00000000000001,
        "return_30d_pct": -26.62669953458331,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 3.499471977698697,
        "mc_fdv": 1,
        "history_days": 1096,
        "score": 95,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 151966857.5,
        "peer_median_return_30d_pct": -27.92655,
        "coin_rank_in_category": 14
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:17.838Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": 14,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "bonk",
            "symbol": "bonk",
            "market_cap": 166980893,
            "price_change_percentage_30d": -28.3144
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          },
          {
            "id": "fartcoin",
            "symbol": "fartcoin",
            "market_cap": 54794959,
            "price_change_percentage_30d": -50.2717
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=dogwifcoin",
      "evidenceId": "E1",
      "ok": true,
      "ms": 500
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id dogwifcoin",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A1: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 9
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      "evidenceId": "E3",
      "ok": true,
      "ms": 64
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=dogwifcoin points=1097",
      "evidenceId": "E4",
      "ok": true,
      "ms": 465
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      "evidenceId": "E5",
      "ok": true,
      "ms": 478
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 569
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 95, rating Healthy",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 0
    }
  ],
  "hash": "2229ff23236fb129ebb1ac292406f2c1151264728e85b72266730e7bb53864dc",
  "attribution": "Powered by CoinGecko API",
  "durationMs": 1369
}
```

</details>

### MOONCAT (mint): Risky 30.0, agentic mode

HTTP 200, wall time 13.7 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
  "asOf": "2026-12-12T09:51:13.987Z",
  "coin": {
    "coinId": null,
    "mint": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
    "name": "MOONCAT",
    "symbol": "MOONCAT",
    "image": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 68009.9714,
      "display": "$68.01K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "The liquidity depth of $68,009.97 is below the $100,000 threshold required for a higher safety score (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The mint authority is revoked, which prevents the creation of new tokens and protects against supply inflation (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority is revoked, ensuring that holders cannot have their assets locked by the contract creator (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 34.5991,
      "display": "34.60%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The top 10 holders control 34.60% of the supply, indicating a moderate concentration of ownership (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 58.44155844155844,
      "display": "58.4",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The GeckoTerminal trust score of 58.4 reflects a moderate level of community and technical reliability (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 30,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "The coin has a Keelscore of 30, which indicates its overall health and safety rating according to the platform's internal metrics.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders control 34.5991% of the supply, reflecting the level of token concentration among the largest addresses.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The asset maintains a liquidity level of 68009.9714 USD, representing the available depth for trading.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "Despite the low liquidity and missing historical data, the token has successfully mitigated the most severe rug-pull risks by revoking both mint and freeze authorities (E3). Furthermore, the top-10 holder concentration of 34.60% is relatively healthy for a low-liquidity asset, suggesting that the supply is not overwhelmingly dominated by a single entity compared to many peer tokens (E1).",
  "selfChecks": [
    "Verify the current liquidity depth on GeckoTerminal to ensure it has not dropped below $68,009.97.",
    "Check the 'Holders' tab on a Solana block explorer to confirm the top 10 share remains near 34.60%.",
    "Confirm on Solscan that the Mint Authority and Freeze Authority fields are still set to 'None'.",
    "Monitor the 24h volume to see if it begins to exceed the total liquidity, which could indicate wash trading."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The coin achieved a GT score of 58.44155844155844, a component of its technical evaluation.",
      "why": "numbers not found in cited evidence: 58.44155844155844"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/info",
      "fetchedAt": "2026-12-12T09:51:14.434Z",
      "data": {
        "address": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
        "name": "MOONCAT",
        "symbol": "MOONCAT",
        "coingecko_coin_id": null,
        "gt_score": 58.44155844155844,
        "gt_score_details": {
          "pool": 25.714,
          "transaction": 80,
          "creation": 0,
          "info": 60,
          "holders": 78.75
        },
        "mint_authority": null,
        "freeze_authority": null,
        "holders": {
          "count": 3269,
          "distribution_percentage": {
            "top_10": "34.5991",
            "11_20": "13.1042",
            "21_40": "13.5644",
            "rest": "38.7323"
          },
          "last_updated": "2026-12-12T09:50:33Z"
        },
        "categories": [
          "Urban Dictionary"
        ],
        "image_url": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:15.912Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:16.104Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "982793335242676",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/pools",
      "fetchedAt": "2026-12-12T09:51:16.321Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "1EZ9JtLTgvYYSqkYsmT2ai5EWrd4Ua7Ea7ADy2nN3PH",
            "name": "MOONCAT / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 38145.8707,
            "pool_created_at": "2026-12-11T01:02:09Z"
          },
          {
            "address": "AcRh3NSzDaSbEKbN5J47AaEN65UK5TCrchy1ioztKdMs",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 624.4413,
            "pool_created_at": "2026-12-11T01:26:47Z"
          },
          {
            "address": "9UHocp4pUd4RyoBUgtyP2PYFbFM59F3EAR1yor23moqt",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1491.267,
            "pool_created_at": "2026-12-11T02:03:42Z"
          },
          {
            "address": "HNusqaRaJrvPA1Z7pzC6Rqjo3HTBzby1dBbdiJ1W8A3R",
            "name": "MOONCAT / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 769.1667,
            "pool_created_at": "2026-12-11T01:06:12Z"
          },
          {
            "address": "D2pUwfp6SMcGxaSbaHrWzbsCPakJNvF2ABZzqH4gWk9H",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 848.8152,
            "pool_created_at": "2026-12-11T01:05:32Z"
          },
          {
            "address": "2WLeDGv9Huj37agDc33hZ9iXWFPsXR8H3HFTsKF9Ykq6",
            "name": "MOONCAT / SOL",
            "dex": "orca",
            "reserve_in_usd": 141.7998,
            "pool_created_at": "2026-12-11T08:22:03Z"
          },
          {
            "address": "6BdsRuNRc7q8bDk6bRUFY1gJYmJHq5vkZPrxWDF18JKz",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 366.7827,
            "pool_created_at": "2026-12-11T02:42:39Z"
          },
          {
            "address": "3NnDFtxhNRka6kcrg1vKsk4Q11XQt3WvZ8oQoNL7gNRb",
            "name": "moondog / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 834.5617,
            "pool_created_at": "2026-12-11T01:18:26Z"
          },
          {
            "address": "5GRKDrSzQChUJteyGCR3GpiLxotysR6WMpaJDUmJRAH3",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 203.1528,
            "pool_created_at": "2026-12-11T01:31:08Z"
          },
          {
            "address": "3teFm2TtZfuEuSAuiwhohdSyHdEja2kgFFz1NbL9Vdi6",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 1174.6751,
            "pool_created_at": "2026-12-11T01:15:27Z"
          },
          {
            "address": "8B5vAj5TgNR2n6Disk5NKwxLUapTtgX5ba9SPJ5z7qfo",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 517.8316,
            "pool_created_at": "2026-12-11T01:28:37Z"
          },
          {
            "address": "3yqSgz2TCv3rX6FXoesMq4gkTiEweG86z7KWHVpm8jTW",
            "name": "ABTC / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 991.1037,
            "pool_created_at": "2026-12-11T01:43:19Z"
          },
          {
            "address": "3UEm5U2x9FDuDiPeSqYGKxApQdyxuXxXvyjHHeZMpddm",
            "name": "MOONPEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 2512.0919,
            "pool_created_at": "2026-12-11T01:10:06Z"
          },
          {
            "address": "Aho3JvoJoEfmB9HdwUkbuaWLYUmypJsqsFmQDRxAc1CV",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 960.5557,
            "pool_created_at": "2026-12-11T01:18:29Z"
          },
          {
            "address": "9rx3QTYeaMtPxETVWWtT3N6zgX4dTjwYCPrvSWjVHQsu",
            "name": "PEPE / MOONCAT",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 0.648,
            "pool_created_at": "2026-12-11T06:22:19Z"
          },
          {
            "address": "FY1UZv8B9vEmkyZ8BQczFoV88gDAdtRU1erA9BdRFtE3",
            "name": "MOONCUPSEY / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 5123.5299,
            "pool_created_at": "2026-12-11T01:09:54Z"
          },
          {
            "address": "4BHnREe2Q2JqS7uCNTyvSrZh9qJGYh7aVsvbZ2Wyo4Yw",
            "name": "MI / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3826.5067,
            "pool_created_at": "2026-12-11T01:10:44Z"
          },
          {
            "address": "CrbisEYYXaYpgAGPkaBbFsiocJjMRNxdESNghitfeHh2",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3245.0136,
            "pool_created_at": "2026-12-11T01:09:41Z"
          },
          {
            "address": "5rJF3p4eN4jxrvaMynPpvDhCf26B81Roxfv6MwBJrHUg",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3197.438,
            "pool_created_at": "2026-12-11T01:20:46Z"
          },
          {
            "address": "C7dQWAptBWfftaiNPQCBQcnk8TXFz6ZSEqk3tF4SoyFq",
            "name": "pepecoin / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3034.7193,
            "pool_created_at": "2026-12-11T01:58:22Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:20.886Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 68009.9714,
        "top10_pct": 34.5991,
        "gt_score": 58.44155844155844,
        "score": 30
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E1",
      "ok": true,
      "ms": 447
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1474,
      "detail": "gemini-3-flash-preview · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 4
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E3",
      "ok": true,
      "ms": 195
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 413
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 4565,
      "detail": "gemini-3-flash-preview · answer (58 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 30, rating Risky",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1073,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1949,
      "detail": "gemini-3-flash-preview · answer (608 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 58.44155844155844",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 3739,
      "detail": "gemini-3-flash-preview · answer (2175 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    }
  ],
  "hash": "265c452d1897697b6b5bf5838f016ea3087f9ad18635c1d62059fc163c3a9bbc",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 13662
}
```

</details>

### MOONCAT (mint): Risky 30.0, partial mode (same score as agentic)

HTTP 200, wall time 2.7 s

<details>
<summary>Open the complete response</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "partial",
  "agentsRun": [
    "A1"
  ],
  "query": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
  "asOf": "2026-12-12T14:53:13.817Z",
  "coin": {
    "coinId": null,
    "mint": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
    "name": "MOONCAT",
    "symbol": "MOONCAT",
    "image": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 68492.91819999999,
      "display": "$68.49K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $68.49K, which scores 0 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 35.7199,
      "display": "35.72%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 35.72%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 58.44155844155844,
      "display": "58.4",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 58.4, which scores 50 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 30,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "Its Solana pools hold $68.49K in reserves in total.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 35.72% of the supply.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 30 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1a liquidity depth, D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/info",
      "fetchedAt": "2026-12-12T14:53:14.205Z",
      "data": {
        "address": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
        "name": "MOONCAT",
        "symbol": "MOONCAT",
        "coingecko_coin_id": null,
        "gt_score": 58.44155844155844,
        "gt_score_details": {
          "pool": 25.714,
          "transaction": 80,
          "creation": 0,
          "info": 60,
          "holders": 78.75
        },
        "mint_authority": null,
        "freeze_authority": null,
        "holders": {
          "count": 3202,
          "distribution_percentage": {
            "top_10": "35.7199",
            "11_20": "12.8687",
            "21_40": "14.216",
            "rest": "37.1954"
          },
          "last_updated": "2026-12-12T14:51:58Z"
        },
        "categories": [
          "Urban Dictionary"
        ],
        "image_url": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:14.985Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:15.039Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "982792552584295",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/pools",
      "fetchedAt": "2026-12-12T14:53:15.368Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "1EZ9JtLTgvYYSqkYsmT2ai5EWrd4Ua7Ea7ADy2nN3PH",
            "name": "MOONCAT / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 38254.7838,
            "pool_created_at": "2026-12-11T01:02:09Z"
          },
          {
            "address": "9UHocp4pUd4RyoBUgtyP2PYFbFM59F3EAR1yor23moqt",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1519.1857,
            "pool_created_at": "2026-12-11T02:03:42Z"
          },
          {
            "address": "AcRh3NSzDaSbEKbN5J47AaEN65UK5TCrchy1ioztKdMs",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 423.0422,
            "pool_created_at": "2026-12-11T01:26:47Z"
          },
          {
            "address": "D2pUwfp6SMcGxaSbaHrWzbsCPakJNvF2ABZzqH4gWk9H",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1257.3117,
            "pool_created_at": "2026-12-11T01:05:32Z"
          },
          {
            "address": "HNusqaRaJrvPA1Z7pzC6Rqjo3HTBzby1dBbdiJ1W8A3R",
            "name": "MOONCAT / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 646.1847,
            "pool_created_at": "2026-12-11T01:06:12Z"
          },
          {
            "address": "3NnDFtxhNRka6kcrg1vKsk4Q11XQt3WvZ8oQoNL7gNRb",
            "name": "moondog / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 866.4814,
            "pool_created_at": "2026-12-11T01:18:26Z"
          },
          {
            "address": "6BdsRuNRc7q8bDk6bRUFY1gJYmJHq5vkZPrxWDF18JKz",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 55.3528,
            "pool_created_at": "2026-12-11T02:42:39Z"
          },
          {
            "address": "2WLeDGv9Huj37agDc33hZ9iXWFPsXR8H3HFTsKF9Ykq6",
            "name": "MOONCAT / SOL",
            "dex": "orca",
            "reserve_in_usd": 142.9574,
            "pool_created_at": "2026-12-11T08:22:03Z"
          },
          {
            "address": "5GRKDrSzQChUJteyGCR3GpiLxotysR6WMpaJDUmJRAH3",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 204.9262,
            "pool_created_at": "2026-12-11T01:31:08Z"
          },
          {
            "address": "3teFm2TtZfuEuSAuiwhohdSyHdEja2kgFFz1NbL9Vdi6",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 1184.9294,
            "pool_created_at": "2026-12-11T01:15:27Z"
          },
          {
            "address": "3yqSgz2TCv3rX6FXoesMq4gkTiEweG86z7KWHVpm8jTW",
            "name": "ABTC / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 999.7556,
            "pool_created_at": "2026-12-11T01:43:19Z"
          },
          {
            "address": "8B5vAj5TgNR2n6Disk5NKwxLUapTtgX5ba9SPJ5z7qfo",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 522.3521,
            "pool_created_at": "2026-12-11T01:28:37Z"
          },
          {
            "address": "Aho3JvoJoEfmB9HdwUkbuaWLYUmypJsqsFmQDRxAc1CV",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 968.3694,
            "pool_created_at": "2026-12-11T01:18:29Z"
          },
          {
            "address": "9rx3QTYeaMtPxETVWWtT3N6zgX4dTjwYCPrvSWjVHQsu",
            "name": "PEPE / MOONCAT",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 0.6297,
            "pool_created_at": "2026-12-11T06:22:19Z"
          },
          {
            "address": "FY1UZv8B9vEmkyZ8BQczFoV88gDAdtRU1erA9BdRFtE3",
            "name": "MOONCUPSEY / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 5165.2076,
            "pool_created_at": "2026-12-11T01:09:54Z"
          },
          {
            "address": "4BHnREe2Q2JqS7uCNTyvSrZh9qJGYh7aVsvbZ2Wyo4Yw",
            "name": "MI / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3857.6337,
            "pool_created_at": "2026-12-11T01:10:44Z"
          },
          {
            "address": "CrbisEYYXaYpgAGPkaBbFsiocJjMRNxdESNghitfeHh2",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3271.4104,
            "pool_created_at": "2026-12-11T01:09:41Z"
          },
          {
            "address": "5rJF3p4eN4jxrvaMynPpvDhCf26B81Roxfv6MwBJrHUg",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3225.3501,
            "pool_created_at": "2026-12-11T01:20:46Z"
          },
          {
            "address": "C7dQWAptBWfftaiNPQCBQcnk8TXFz6ZSEqk3tF4SoyFq",
            "name": "pepecoin / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3061.211,
            "pool_created_at": "2026-12-11T01:58:22Z"
          },
          {
            "address": "52W5dTVvVJxQXjrWotPUe96ifXpNCiTXik8KEKVMzUZz",
            "name": "MH / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 2865.8433,
            "pool_created_at": "2026-12-11T01:20:11Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:16.187Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 68492.91819999999,
        "top10_pct": 35.7199,
        "gt_score": 58.44155844155844,
        "score": 30
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E1",
      "ok": true,
      "ms": 388
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 778,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 2
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E3",
      "ok": true,
      "ms": 55
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 385
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 819,
      "detail": "gemini-3.5-flash-lite · answer (49 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 30, rating Risky",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A2: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    }
  ],
  "hash": "1b462f8fe41d08249a745d9e82e94ca55f6c560ae6c4c213711379d9f7d057ae",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 2636
}
```

</details>
