import { test, eq, ok } from "./harness";
import { canonicalJson, reportHash, sha256Hex } from "../lib/hash";
import type { Report } from "../lib/types";

test("sha256 known vector", async () => {
  eq(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("canonical JSON sorts keys at every level", () => {
  eq(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: null } }), '{"a":{"c":null,"d":[2,{"y":2,"z":1}]},"b":1}');
});

const base = {
  version: "keelscore/v1" as const,
  coin: { coinId: "bonk", mint: "M", name: "Bonk", symbol: "BONK", categories: [], priceUsd: 1, marketCapUsd: 2 },
  asOf: "2026-12-08T00:00:00.000Z",
  indicators: [{ id: "D1a", score: 100, value: 5 }] as unknown as Report["indicators"],
  score: 75, outlook: "Healthy" as const,
};

test("hash is deterministic and ignores non-hashed fields", async () => {
  const h1 = await reportHash(base);
  const h2 = await reportHash({ ...base, coin: { ...base.coin, name: "Other", priceUsd: 9 } });
  eq(h1, h2); ok(/^[0-9a-f]{64}$/.test(h1));
});

test("hash changes when a score changes", async () => {
  ok((await reportHash(base)) !== (await reportHash({ ...base, score: 74.9 })));
});
