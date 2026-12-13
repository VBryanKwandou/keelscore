// Report hash: sha256 over the canonical JSON (keys sorted) of the scored subset.
// Uses Web Crypto, so it runs the same in Node 20 and in the browser.

import type { Report } from "./types";

export function canonicalJson(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return "[" + v.map(canonicalJson).join(",") + "]";
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o).filter((k) => o[k] !== undefined).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(o[k])).join(",") + "}";
}

export function hashSubset(r: Pick<Report, "version" | "coin" | "asOf" | "indicators" | "score" | "outlook">) {
  return {
    version: r.version,
    coinId: r.coin.coinId,
    mint: r.coin.mint,
    asOf: r.asOf,
    indicators: r.indicators.map((i) => ({ id: i.id, score: i.score, value: i.value })),
    score: r.score,
    outlook: r.outlook,
  };
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function reportHash(r: Pick<Report, "version" | "coin" | "asOf" | "indicators" | "score" | "outlook">): Promise<string> {
  return sha256Hex(canonicalJson(hashSubset(r)));
}
