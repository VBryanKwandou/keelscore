// Number gate: every number an agent writes must match a value in the evidence it cites
// (or a value code computed and stored in E-calc), after rounding to the precision shown.

import type { Evidence } from "../types";
import { RUBRIC_CONSTANTS } from "../rubric";

export interface ShownNumber {
  raw: string;
  value: number;      // number as written, before the suffix multiplier, sign dropped
  decimals: number;   // digits after the decimal point as written
  mult: number;       // 1, 1e3, 1e6, 1e9
  percent: boolean;
  money: boolean;
}

const MULT: Record<string, number> = { k: 1e3, m: 1e6, mn: 1e6, b: 1e9, bn: 1e9, t: 1e12 };
const WORD_MULT: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };

export function extractNumbers(text: string): ShownNumber[] {
  // Drop tokens that are identifiers, not measurements: evidence ids, indicator ids, dates, addresses.
  const clean = text
    .replace(/\bE-?calc\b/gi, " ")
    .replace(/\bE\d+\b/g, " ")
    .replace(/\bD[123][a-d]\b/gi, " ")
    .replace(/\b\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?\b/g, " ")
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g, " ")
    .replace(/\b(top|top-)\s?10\b/gi, " ")
    .replace(/\b(A[123]|S&P\s?500|Web3|ERC-?20|SPL)\b/gi, " ");
  const out: ShownNumber[] = [];
  const re = /(\$\s?)?(?<![A-Za-z_\d.,])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s?(%|pp\b|[kKmMbBtT](?:n)?\b|thousand\b|million\b|billion\b|trillion\b)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean))) {
    const intPart = m[2].replace(/,/g, "");
    const dec = m[3] || "";
    const suf = (m[4] || "").toLowerCase();
    const mult = MULT[suf] ?? WORD_MULT[suf] ?? 1;
    out.push({
      raw: m[0].trim(),
      value: Number(intPart + (dec ? "." + dec : "")),
      decimals: dec.length,
      mult,
      percent: suf === "%" || suf === "pp",
      money: !!m[1],
    });
  }
  return out;
}

/** Collects every finite numeric leaf (numbers and numeric strings) of a JSON value. */
export function numericLeaves(v: unknown, acc: number[] = [], depth = 0): number[] {
  if (depth > 12 || acc.length > 50_000) return acc;
  if (typeof v === "number" && Number.isFinite(v)) acc.push(v);
  else if (typeof v === "string") {
    const t = v.trim();
    if (t && /^-?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(t)) acc.push(Number(t));
  } else if (Array.isArray(v)) for (const x of v) numericLeaves(x, acc, depth + 1);
  else if (v && typeof v === "object") for (const x of Object.values(v)) numericLeaves(x, acc, depth + 1);
  return acc;
}

const roundTo = (x: number, d: number) => Number(x.toFixed(Math.min(d, 12)));

/** True when some value in the pool shows as `n` at the written precision. */
export function matches(n: ShownNumber, pool: number[]): boolean {
  const target = n.value;
  for (const v of pool) {
    const a = Math.abs(v);
    const cands = n.percent ? [a, a * 100] : [a];
    for (const c of cands) {
      const scaled = c / n.mult;
      if (n.decimals > 12) {
        if (roundTo(scaled, 12) === roundTo(target, 12)) return true;
      } else if (roundTo(scaled, n.decimals) === target) {
        return true;
      }
    }
  }
  return false;
}

/** Small integers (counts such as "3 peers", "30-day") and rubric constants are always accepted. */
export function isFreeNumber(n: ShownNumber): boolean {
  const full = n.value * n.mult;
  if (n.decimals === 0 && n.mult === 1 && !n.money && n.value <= 31) return true;
  return RUBRIC_CONSTANTS.some((c) => Math.abs(c) === full);
}

export interface GateResult {
  ok: boolean;
  unmatched: string[];
  checked: number;
}

export function checkText(text: string, cited: string[], evidence: Evidence[]): GateResult {
  const ids = new Set(cited.concat("E-calc"));
  const pool: number[] = [];
  for (const e of evidence) if (ids.has(e.id)) numericLeaves(e.data, pool);
  const nums = extractNumbers(text);
  const unmatched = nums.filter((n) => !isFreeNumber(n) && !matches(n, pool)).map((n) => n.raw);
  return { ok: unmatched.length === 0, unmatched, checked: nums.length };
}

/** Evidence ids written in a text, e.g. "(E3, E-calc)". */
export function citedIds(text: string): string[] {
  const s = new Set<string>();
  for (const m of text.matchAll(/\bE(?:-calc|\d+)\b/g)) s.add(m[0]);
  return Array.from(s);
}
