import { test, eq, ok } from "./harness";
import { installWorld, MINT } from "./fixtures";
import { clearCgCache } from "../lib/engine/coingecko";
import { Ctx } from "../lib/engine/context";
import { resolveInput, isMint } from "../lib/engine/data";
import { analyze, NotFoundError } from "../lib/engine/pipeline";
import { reportHash } from "../lib/hash";

const reset = () => { clearCgCache(); delete process.env.GEMINI_API_KEY; delete process.env.GROQ_API_KEY; };

test("isMint detects base58 32-44", () => {
  ok(isMint(MINT)); ok(!isMint("bonk")); ok(!isMint("0OIl" + MINT.slice(4)));
});

test("resolve: mint → coingecko_coin_id", async () => {
  reset(); installWorld();
  const r = await resolveInput(new Ctx(), MINT);
  eq([r.coinId, r.mint], ["bonk", MINT]);
});

test("resolve: exact coin id", async () => {
  reset(); installWorld();
  const r = await resolveInput(new Ctx(), "Bonk");
  eq([r.coinId, r.mint], ["bonk", MINT]);
});

test("resolve: search picks first coin with a Solana platform", async () => {
  reset(); const seen = installWorld({ searchOnly: true });
  const r = await resolveInput(new Ctx(), "bonk");
  eq([r.coinId, r.mint], ["bonk-token", MINT]);
  ok(seen.some((u) => u.includes("/search?query=bonk")));
});

test("resolve: coin without Solana mint keeps coin, no mint", async () => {
  reset(); installWorld({ solana: false });
  const r = await resolveInput(new Ctx(), "bonk");
  eq([r.coinId, r.mint], ["bonk", null]);
});

test("cache: second identical GET is served from memory", async () => {
  reset(); const seen = installWorld();
  await resolveInput(new Ctx(), "bonk"); await resolveInput(new Ctx(), "bonk");
  eq(seen.filter((u) => u.includes("/coins/bonk?")).length, 1);
});

test("pipeline deterministic: full report, scores, hash", async () => {
  reset(); const seen = installWorld();
  const r = await analyze("bonk");
  eq(r.mode, "deterministic"); eq(r.version, "keelscore/v1"); eq(r.indicators.length, 10);
  const s = Object.fromEntries(r.indicators.map((i) => [i.id, i.score]));
  eq(s, { D1a: 100, D1b: 100, D1c: 100, D2a: 100, D2b: 100, D2c: 100, D2d: 100, D3a: 100, D3b: 100, D3c: 100 });
  eq(r.score, 100); eq(r.outlook, "Healthy"); eq(r.knockout, false);
  ok(r.findings.length >= 3, "findings"); ok(r.selfChecks.length > 0);
  ok(r.evidence.some((e) => e.id === "E-calc"));
  eq(r.hash, await reportHash(r));
  ok(r.crossChecks.every((c) => c.ok), "cross checks");
  ok(!JSON.stringify(r).includes("x-cg-pro-api-key"));
  ok(JSON.stringify(r).length < 300_000);
  ok(seen.every((u) => !u.includes("airdrop")));
});

test("pipeline: mint authority set → knockout Risky", async () => {
  reset(); installWorld({ mintAuthority: "AuthAuthAuthAuthAuthAuthAuthAuthAuth" });
  const r = await analyze("bonk");
  eq(r.knockout, true); eq(r.outlook, "Risky");
  eq(r.indicators.find((i) => i.id === "D2a")!.score, 0);
  ok(r.crossChecks.some((c) => !c.ok), "mismatch reported");
});

test("pipeline: authority moved to the System Program address counts as burned, no knockout", async () => {
  reset(); installWorld({ mintAuthority: "11111111111111111111111111111111" });
  const r = await analyze("bonk");
  eq(r.knockout, false);
  const d2a = r.indicators.find((i) => i.id === "D2a")!;
  eq(d2a.score, 100);
  ok(d2a.display.startsWith("burned"), "display says burned");
});

test("pipeline: non-Solana coin marks Solana indicators unavailable", async () => {
  reset(); installWorld({ solana: false });
  const r = await analyze("bonk");
  for (const id of ["D1a", "D2a", "D2b", "D2c", "D2d"]) {
    const i = r.indicators.find((x) => x.id === id)!;
    eq([i.available, i.score, i.display], [false, 0, "not a Solana token"], id);
  }
  eq(r.score, 50);
});

test("pipeline: stablecoin is out of scope", async () => {
  reset(); installWorld({ categories: ["Stablecoins", "Solana Ecosystem"] });
  const r = await analyze("bonk");
  ok(r.outOfScope?.reason.includes("Stablecoins")); eq(r.score, null); eq(r.indicators.length, 0);
});

test("pipeline: unknown query throws NotFoundError", async () => {
  reset();
  const { mockFetch } = await import("./harness");
  mockFetch((url) => (url.includes("/search") ? { status: 200, body: { coins: [] } } : null));
  let threw = false;
  try { await analyze("zzzz-nothing"); } catch (e) { threw = e instanceof NotFoundError; }
  ok(threw);
});
