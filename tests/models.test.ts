import { test, eq, ok, mockFetch } from "./harness";
import { installWorld } from "./fixtures";
import { clearCgCache } from "../lib/engine/coingecko";
import { modelLanes } from "../lib/engine/gemini";
import { toChatMessages } from "../lib/engine/groq";
import { analyze } from "../lib/engine/pipeline";

const KEYS = ["GEMINI_API_KEY", "GEMINI_MODEL", "GROQ_API_KEY", "GROQ_MODEL"];
const clear = () => { clearCgCache(); for (const k of KEYS) delete process.env[k]; };

test("lanes: Gemini flash-lite first, Groq last, none without a key", () => {
  clear();
  eq(modelLanes(), []);
  process.env.GROQ_API_KEY = "g";
  eq(modelLanes().map((l) => l.model), ["openai/gpt-oss-120b"]);
  process.env.GEMINI_API_KEY = "k";
  eq(modelLanes().map((l) => l.model), ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "openai/gpt-oss-120b"]);
  clear();
});

test("groq: tool calls and results keep their order and ids", () => {
  const m = toChatMessages("sys", [
    { role: "user", parts: [{ text: "hi" }] },
    { role: "model", parts: [{ functionCall: { name: "a", args: { x: 1 } } }, { functionCall: { name: "b" } }] },
    { role: "user", parts: [{ functionResponse: { name: "a", response: { ok: true } } }, { functionResponse: { name: "b", response: { ok: false } } }] },
  ]);
  eq(m.map((x) => x.role), ["system", "user", "assistant", "tool", "tool"]);
  eq(m[2].tool_calls!.map((c) => [c.id, c.function.name, c.function.arguments]), [["call_1_0", "a", "{\"x\":1}"], ["call_1_1", "b", "{}"]]);
  eq([m[3].tool_call_id, m[3].content, m[4].tool_call_id], ["call_1_0", "{\"ok\":true}", "call_1_1"]);
});

/** CoinGecko and RPC answers from the fixture world, with both model providers scripted on top. */
function worldWithModels(geminiStatus: number, groq: (body: any) => { status: number; body: unknown }) {
  installWorld();
  const world = globalThis.fetch;
  const hits = { gemini: 0, groq: 0 };
  mockFetch(() => null);
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("generativelanguage")) { hits.gemini++; return new Response("{}", { status: geminiStatus }); }
    if (url.includes("api.groq.com")) {
      hits.groq++;
      const r = groq(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify(r.body), { status: r.status });
    }
    return world(input, init);
  }) as typeof fetch;
  return hits;
}
const say = (content: string) => ({ status: 200, body: { choices: [{ message: { content } }] } });

test("models: a 403 on every Gemini model moves the agents to Groq", async () => {
  clear();
  process.env.GEMINI_API_KEY = "k"; process.env.GROQ_API_KEY = "g";
  const hits = worldWithModels(403, (b) => {
    const sys = b.messages[0].content as string;
    if (sys.includes("You are A2")) return say(JSON.stringify({ findings: [{ text: "Turnover is 0.1 (E-calc).", evidenceIds: ["E-calc"] }, { text: "Volume is $999,999 (E1).", evidenceIds: ["E1"] }] }));
    if (sys.includes("You are A3")) return say(JSON.stringify({ reasons: { D3c: "The chart covers 700 days (E-calc)." }, counterArgument: "Turnover is only 0.1 (E-calc).", selfChecks: ["Open the mint in a block explorer."] }));
    return say("Done.");
  });
  const r = await analyze("bonk");
  clear();
  eq([r.mode, r.agentsRun, r.model], ["agentic", ["A1", "A2", "A3"], "openai/gpt-oss-120b"]);
  ok(hits.gemini >= 2 && hits.groq >= 3, `hits ${JSON.stringify(hits)}`);
  eq(r.rejected.map((x) => x.text), ["Volume is $999,999 (E1)."]);
});

test("groq: a 400 from an invented tool is asked again with tools off", async () => {
  clear();
  process.env.GROQ_API_KEY = "g";
  const choices: unknown[] = [];
  worldWithModels(403, (b) => {
    const sys = b.messages[0].content as string;
    if (sys.includes("You are A2")) {
      choices.push(b.tool_choice);
      if (b.tool_choice !== "none") return { status: 400, body: { error: { code: "tool_use_failed" } } };
      return say(JSON.stringify({ findings: [{ text: "Turnover is 0.1 (E-calc).", evidenceIds: ["E-calc"] }] }));
    }
    return say(sys.includes("You are A3") ? "{}" : "Done.");
  });
  const r = await analyze("bonk");
  clear();
  eq(choices, ["auto", "none"]);
  eq(r.agentsRun, ["A1", "A2", "A3"]);
});

test("models: every provider down still gives a full report, labelled deterministic", async () => {
  clear();
  process.env.GEMINI_API_KEY = "k"; process.env.GROQ_API_KEY = "g";
  worldWithModels(403, () => ({ status: 429, body: {} }));
  const r = await analyze("bonk");
  clear();
  eq([r.mode, r.agentsRun, r.model, r.indicators.length], ["deterministic", [], undefined, 10]);
  ok(r.trace.some((t) => t.name === "deterministic fallback" && /http 403/.test(t.detail) && /http 429/.test(t.detail)));
});
