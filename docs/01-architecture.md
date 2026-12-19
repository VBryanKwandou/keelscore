# Architecture

Keelscore rates the health and safety of a Solana token (Healthy, Caution or Risky). It describes the token's current condition and does not forecast price. Agents gather and explain data; code sets every score; every number shown links to the raw data it came from.

## Flow

```
query -> A1 Data agent -> gate -> A2 Research agent -> gate -> code scoring -> A3 Scoring agent -> gate -> Report (+ hash)
```

The order A1 -> A2 -> A3 is fixed. Inside each agent the model runs a ReAct loop (reason, call a tool, read the result) using Gemini REST function calling.

## The three agents

- **A1 Data agent.** Tools: `search_coin`, `get_coin`, `get_market_chart`, `get_onchain_token`, `get_pools`, `get_top_holders`, `read_solana_mint`. The model chooses which tools to call and in what order.
- **A2 Research agent.** Tool: `get_category_peers`. Compares the coin with up to 20 peers in its main CoinGecko category (median market cap, median 30-day return, the coin's rank) and writes 3 to 6 findings, each citing evidence ids.
- **A3 Scoring agent.** Receives the indicator scores computed by code (read-only). Writes one reason sentence per indicator with evidence ids, a strongest counter-argument, and up to 4 checks the user can do themselves. It cannot change a score: code overwrites any score it emits.

## Evidence store

Every tool result is stored as an evidence record with an id (`E1`, `E2`, ...), source (`coingecko` or `solana-rpc`), endpoint path with the API key stripped, fetch time, and raw JSON. Indicator rows, findings and reasons point to these ids, and the UI opens the raw JSON of any id.

## Code gates

- **After A1:** every input for the 10 indicators must be in the evidence store, or recorded as unavailable after a real call. If something is missing the agent is re-prompted once; after that, code fetches the rest itself and the trace records a "forced step".
- **After A2 and A3:** every number in the agent's text must appear in a cited evidence record (rounding to the shown precision is allowed). A finding or reason that fails is dropped and listed as rejected in the report.
- **Scoring:** the 10 indicator scores, the overall score and the outlook are computed by code only (see [03-rubric.md](03-rubric.md)).

## Deterministic fallback

The agents try the Gemini flash-lite models first and, when `GROQ_API_KEY` is set, an open model on Groq after that. Without any model key, or when every model fails, code fetches all data, scores it and fills reasons from templates. The report shows `mode: "deterministic"`. The app works fully in this mode.

## Agent trace

Every tool call (agent, tool, arguments, evidence id, duration), every gate decision and every forced step is recorded and shown in the UI as "Agent trace".

## Report hash

`sha256` over the canonical JSON (keys sorted) of `{ version, coinId, mint, asOf, indicators[{id,score,value}], score, outlook }`, computed in `lib/hash.ts` with Web Crypto so the same code runs on the server and in the browser.

## Devnet memo record

The user can record the report on Solana devnet with their own browser wallet (Phantom, Solflare or Backpack). The app builds a transaction with one Memo program instruction (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) whose data is `keelscore:v1:<coinId or mint>:<score>:<outlook>:<hash>`, the wallet signs and sends it, and the app links the devnet explorer. There is no server wallet.

The `/verify` page takes a transaction signature and the downloaded report JSON, reads the memo from devnet, recomputes the hash from the JSON and shows whether they match.

## Data sources

- CoinGecko Pro API (coin, market chart, onchain token info, pools, top holders, category peers). Key is server-side only.
- Solana mainnet RPC `getAccountInfo` (read-only) for mint and freeze authority; this is the source of truth, cross-checked with CoinGecko, and a mismatch is reported.
