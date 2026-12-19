// Per-analysis state: evidence store, trace, data slots and the time budget.

import type { Evidence, TraceStep } from "../types";

/** Named inputs the indicators need. Each is filled with an evidence id or an explicit unavailable reason. */
export type Slot = "coin" | "chart" | "solChart" | "tokenInfo" | "pools" | "rpcMint" | "peers" | "topHolders";

export interface SlotState {
  evidenceId?: string;
  unavailable?: string;
  data?: unknown; // full (untrimmed) data, used by code; never serialized into the report
}

export class Ctx {
  readonly started = Date.now();
  readonly deadline: number;
  evidence: Evidence[] = [];
  trace: TraceStep[] = [];
  slots: Partial<Record<Slot, SlotState>> = {};
  coinId: string | null = null;
  mint: string | null = null;
  calc: Record<string, number | string | null> = {};
  budgetExceeded = false;
  models = new Set<string>(); // every model that answered an agent step in this analysis
  private n = 0;

  constructor(budgetMs = 50_000) {
    this.deadline = this.started + budgetMs;
  }

  remaining() {
    return this.deadline - Date.now();
  }

  overBudget(marginMs = 0) {
    return this.remaining() <= marginMs;
  }

  addEvidence(source: Evidence["source"], endpoint: string, data: unknown): string {
    this.n += 1;
    const id = `E${this.n}`;
    this.evidence.push({ id, source, endpoint: stripKey(endpoint), fetchedAt: new Date().toISOString(), data });
    return id;
  }

  step(s: TraceStep) {
    this.trace.push(s);
  }

  fill(slot: Slot, st: SlotState) {
    this.slots[slot] = st;
  }

  has(slot: Slot) {
    const s = this.slots[slot];
    return !!s && (!!s.evidenceId || !!s.unavailable);
  }

  data<T = unknown>(slot: Slot): T | undefined {
    return this.slots[slot]?.data as T | undefined;
  }

  ev(slot: Slot): string[] {
    const id = this.slots[slot]?.evidenceId;
    return id ? [id] : [];
  }

  /** Writes or refreshes the E-calc evidence record holding every value computed by code. */
  syncCalc() {
    const rec = this.evidence.find((e) => e.id === "E-calc");
    const data = { note: "values computed by code from the cited evidence", ...this.calc };
    if (rec) rec.data = data;
    else this.evidence.push({ id: "E-calc", source: "computed", endpoint: "computed:indicators", fetchedAt: new Date().toISOString(), data });
  }
}

export function stripKey(endpoint: string): string {
  return endpoint.replace(/([?&])(x_cg_pro_api_key|x_cg_demo_api_key|key|api_key)=[^&]*/gi, "$1").replace(/[?&]$/, "");
}
