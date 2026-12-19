// Shared contract between the engine (lib/engine, app/api) and the UI (app/, components/).
// Owned by the engine agent after creation; the UI only imports it.

export type IndicatorId =
  | "D1a" | "D1b" | "D1c"
  | "D2a" | "D2b" | "D2c" | "D2d"
  | "D3a" | "D3b" | "D3c";

export type Outlook = "Healthy" | "Caution" | "Risky"; // health and safety rating, not a price forecast

export interface Evidence {
  id: string;            // "E1", "E2", ...
  source: "coingecko" | "solana-rpc" | "computed"; // "computed" = values derived by code (E-calc)
  endpoint: string;      // path without the API key, e.g. "/coins/bonk"
  fetchedAt: string;     // ISO time
  data: unknown;         // raw JSON as returned (may be trimmed for size)
}

export interface IndicatorResult {
  id: IndicatorId;
  dimension: "Market" | "Onchain safety" | "Performance" | "Tokenomics" | "Resilience";
  name: string;
  value: number | string | null;   // measured value, null when unavailable
  display: string;                 // human string, e.g. "$1.24M" or "revoked"
  score: 0 | 50 | 100;
  rule: string;                    // threshold rule that produced the score
  evidenceIds: string[];
  available: boolean;
  knockout?: boolean;              // true when this indicator forces Risky
  reason?: string;                 // A3 sentence or template sentence
}

export interface Finding {
  text: string;
  evidenceIds: string[];
}

export interface TraceStep {
  agent: "A1" | "A2" | "A3" | "code";
  kind: "tool" | "gate" | "forced" | "llm" | "info";
  name: string;            // tool name or gate name
  detail: string;          // args summary or gate decision
  evidenceId?: string;
  ok: boolean;
  ms?: number;
}

export interface Report {
  version: "keelscore/v1";
  mode: "agentic" | "partial" | "deterministic"; // partial = some agents ran on the LLM, the rest fell back to code
  agentsRun?: ("A1" | "A2" | "A3")[];             // agents that finished on the LLM
  query: string;
  asOf: string;                   // ISO time of analysis
  coin: {
    coinId: string | null;
    mint: string | null;
    name: string;
    symbol: string;
    image?: string;
    categories: string[];
    priceUsd: number | null;
    marketCapUsd: number | null;
  };
  outOfScope?: { reason: string };
  indicators: IndicatorResult[];
  score: number | null;           // SAW mean 0–100, one decimal
  outlook: Outlook | null;
  knockout: boolean;
  findings: Finding[];            // A2 (or template)
  counterArgument: string;        // A3 (or template)
  selfChecks: string[];           // A3 (or template)
  rejected: { agent: "A2" | "A3"; text: string; why: string }[];
  crossChecks: { name: string; ok: boolean; detail: string }[]; // e.g. CoinGecko vs Solana RPC authority
  evidence: Evidence[];
  trace: TraceStep[];
  hash: string;                   // sha256 hex of the canonical subset (lib/hash.ts)
  attribution: "Powered by CoinGecko API";
  model?: string;                 // model or models that answered the agents, comma separated
  durationMs?: number;            // wall time of the analysis
  budgetExceeded?: boolean;       // true when the time budget forced a deterministic finish
}
