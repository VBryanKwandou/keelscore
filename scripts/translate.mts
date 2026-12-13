// Machine-translates the English dictionary (lib/i18n.ts) into every language in lib/languages.ts
// except the hand-written ones, writing public/i18n/<code>.json. The picker marks these as machine translated.
//
// Run: npx tsx scripts/translate.mts            (all missing or incomplete languages)
//      npx tsx scripts/translate.mts fr de ja   (only these)
//      FORCE=1 npx tsx scripts/translate.mts    (redo everything)
// Needs GEMINI_API_KEY in .env.local or the environment. The key is only sent to the Gemini API.

import fs from "node:fs";
import path from "node:path";
import { EN, type DictKey } from "../lib/i18n";
import { HAND_WRITTEN, LANGUAGES, type LangEntry } from "../lib/languages";

function loadEnv() {
  const f = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const KEY = process.env.GEMINI_API_KEY ?? "";
if (!KEY) {
  console.error("GEMINI_API_KEY is not set.");
  process.exit(1);
}
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3-flash-preview"];
const OUT = path.join(process.cwd(), "public", "i18n");
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 6);
const FORCE = process.env.FORCE === "1";
fs.mkdirSync(OUT, { recursive: true });

const KEEP = [
  "Keelscore", "CoinGecko", "GeckoTerminal", "Solana", "SOL", "BONK", "Bonk", "FDV", "SHA-256", "SAW", "USD",
  "RPC", "Phantom", "Solflare", "Backpack", "Memo", "computeSaw", "classify", "lib/rubric.ts", "A1", "A2", "A3",
  "D1a", "D1b", "D1c", "D2a", "D2b", "D2c", "D2d", "D3a", "D3b", "D3c", "JSON", "GitHub", "Spearman",
];

const keys = Object.keys(EN) as DictKey[];
const half = Math.ceil(keys.length / 2);
const CHUNKS = [keys.slice(0, half), keys.slice(half)];

const digits = (s: string) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((d) => d.replace(/[.,]/g, ""));

/** A translation is kept only if every number in the English text survives and kept names stay. */
function valid(en: string, tr: unknown): tr is string {
  if (typeof tr !== "string" || !tr.trim()) return false;
  const have = digits(tr).join(" ");
  for (const d of digits(en)) if (!have.includes(d)) return false;
  for (const k of ["Keelscore", "CoinGecko", "Solana"]) if (en.includes(k) && !tr.includes(k)) return false;
  return true;
}

async function callGemini(model: string, lang: LangEntry, part: Record<string, string>): Promise<Record<string, unknown>> {
  const system = [
    `You localize the interface of Keelscore, a web app that rates the health and safety of Solana tokens.`,
    `Translate every JSON value from English into ${lang.name} (${lang.native}, language code ${lang.code}).`,
    `Return one JSON object with exactly the same keys and the translated strings as values. No extra keys, no comments.`,
    `Keep these exactly as written: ${KEEP.join(", ")}, URLs, file names, code identifiers, math symbols (>=, <=, $, %, pp) and every number.`,
    `Write numbers with the same Western digits 0-9 as the source. Do not convert or round them.`,
    `Use plain, natural wording a retail crypto user would understand. Keep short labels short. Keep the meaning exact: this app never gives investment advice and never promises returns.`,
  ].join("\n");
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(part) }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
      maxOutputTokens: 16384,
      ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
    },
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 120_000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 160)}`);
    const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[] };
    const c = j.candidates?.[0];
    const text = c?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (c?.finishReason && c.finishReason !== "STOP") throw new Error(`finishReason ${c.finishReason}`);
    return JSON.parse(text) as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

async function translateLang(lang: LangEntry): Promise<{ code: string; ok: number; model: string }> {
  const file = path.join(OUT, `${lang.code}.json`);
  const prev: Record<string, string> = !FORCE && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const out: Record<string, string> = {};
  for (const k of keys) if (valid(EN[k], prev[k])) out[k] = prev[k];
  let used = "cache";
  for (const chunk of CHUNKS) {
    const todo = chunk.filter((k) => !(k in out));
    if (todo.length === 0) continue;
    const part = Object.fromEntries(todo.map((k) => [k, EN[k]]));
    for (let attempt = 0; attempt < MODELS.length * 2; attempt++) {
      const model = MODELS[attempt % MODELS.length];
      try {
        const got = await callGemini(model, lang, part);
        let kept = 0;
        for (const k of todo) {
          if (valid(EN[k], got[k])) {
            out[k] = (got[k] as string).trim();
            kept++;
          }
        }
        used = model;
        if (kept >= todo.length * 0.9) break;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.warn(`  ${lang.code} ${model} attempt ${attempt + 1}: ${msg}`);
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
  }
  fs.writeFileSync(file, JSON.stringify(out));
  return { code: lang.code, ok: Object.keys(out).length, model: used };
}

const only = process.argv.slice(2);
const queue = LANGUAGES.filter((l) => !HAND_WRITTEN.has(l.code) && (only.length === 0 || only.includes(l.code)));
console.log(`Translating ${keys.length} keys into ${queue.length} languages, ${CONCURRENCY} at a time.`);

const results: { code: string; ok: number; model: string }[] = [];
let next = 0;
async function worker() {
  while (next < queue.length) {
    const lang = queue[next++];
    const r = await translateLang(lang);
    results.push(r);
    console.log(`${String(results.length).padStart(3)}/${queue.length} ${r.code.padEnd(8)} ${r.ok}/${keys.length} keys (${r.model})`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// Coverage file: lets the docs and the picker report how complete each machine translation is.
const coverage: Record<string, number> = {};
for (const l of LANGUAGES) {
  if (HAND_WRITTEN.has(l.code)) continue;
  const f = path.join(OUT, `${l.code}.json`);
  coverage[l.code] = fs.existsSync(f) ? Object.keys(JSON.parse(fs.readFileSync(f, "utf8"))).length : 0;
}
fs.writeFileSync(path.join(OUT, "_coverage.json"), JSON.stringify({ total: keys.length, generatedAt: new Date().toISOString(), coverage }, null, 1));
const full = Object.values(coverage).filter((n) => n === keys.length).length;
console.log(`Done. ${full}/${Object.keys(coverage).length} languages complete; missing keys fall back to English.`);
