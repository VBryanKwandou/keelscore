// Minimal Gemini REST client with function calling. The key is read at call time and only sent as a header.

export interface Part {
  text?: string;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: Record<string, unknown> };
  [k: string]: unknown; // thoughtSignature and other fields are echoed back unchanged
}
export interface Content {
  role: "user" | "model";
  parts: Part[];
}
export interface FunctionDecl {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}
export interface GeminiReply {
  content: Content;
  text: string;
  calls: { name: string; args: Record<string, unknown> }[];
}

export function geminiKey(): string {
  return (process.env.GEMINI_API_KEY || "").replace(/[^\x21-\x7E]/g, "");
}
export function geminiModel(): string {
  return process.env.GEMINI_MODEL || "gemini-3.5-flash";
}
export function hasGemini(): boolean {
  return geminiKey().length > 0;
}

const FALLBACK_MODEL = "gemini-3.5-flash";
// Retry order when a model is overloaded (503) or hangs. All three answer function calls.
const ROTATION = ["gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
export function modelFor(attempt: number): string {
  if (attempt <= 1) return geminiModel();
  const others = ROTATION.filter((m) => m !== geminiModel());
  return others[(attempt - 2) % others.length] || geminiModel();
}

export class GeminiError extends Error {}

export async function callGemini(opts: {
  system: string;
  contents: Content[];
  tools?: FunctionDecl[];
  json?: boolean;
  timeoutMs: number;
  attempt?: number; // 1-based; later attempts rotate to other models when one is overloaded
}): Promise<GeminiReply> {
  const model = modelFor(opts.attempt ?? 1);
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: opts.contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 4096,
      // Keep latency inside the 50 s budget: minimal thinking.
      thinkingConfig: /^gemini-[3-9]/.test(model) ? { thinkingLevel: "minimal" } : { thinkingBudget: 0 },
      ...(opts.json && !opts.tools?.length ? { responseMimeType: "application/json" } : {}),
    },
  };
  if (opts.tools?.length) body.tools = [{ functionDeclarations: opts.tools }];
  const send = (model: string) =>
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": geminiKey() },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(Math.max(1000, opts.timeoutMs)),
      cache: "no-store",
    });
  let res: Response;
  try {
    res = await send(model);
    // A retired model name answers 404; retry once on the current default model.
    if (res.status === 404 && model !== FALLBACK_MODEL) res = await send(FALLBACK_MODEL);
  } catch (e) {
    throw new GeminiError(`${model}: request failed: ${(e as Error)?.name || "error"}`);
  }
  if (!res.ok) throw new GeminiError(`${model}: http ${res.status}`);
  const j = (await res.json()) as { candidates?: { content?: Content; finishReason?: string }[] };
  const content = j.candidates?.[0]?.content;
  if (!content || !Array.isArray(content.parts)) throw new GeminiError(`gemini returned no content (${j.candidates?.[0]?.finishReason || "unknown"})`);
  content.role = "model";
  const text = content.parts.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("");
  const calls = content.parts
    .filter((p) => p.functionCall)
    .map((p) => ({ name: p.functionCall!.name, args: (p.functionCall!.args || {}) as Record<string, unknown> }));
  return { content, text, calls };
}

/** Parses a JSON object from model text, tolerating code fences and leading prose. */
export function parseJsonLoose<T = unknown>(text: string): T | null {
  const t = text.replace(/```(?:json)?/gi, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(t.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

/**
 * Hedged call: start on the primary model, and if no answer arrives within hedgeMs start the same
 * request on the next model. The first valid reply wins and the other request is aborted.
 * Gemini latency is spiky per model (measured 0.6 s to 20 s for the same prompt), so this keeps
 * one slow model from stalling an agent.
 */
export async function callGeminiHedged(opts: Parameters<typeof callGemini>[0] & { hedgeMs?: number; lanes?: number }): Promise<GeminiReply & { model: string }> {
  const lanes = Math.max(1, opts.lanes ?? 3);
  const hedgeMs = opts.hedgeMs ?? 3_500;
  const start = Date.now();
  return await new Promise((resolve, reject) => {
    let done = false;
    let failed = 0;
    let started = 0;
    const errors: string[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const launch = (lane: number) => {
      if (done) return;
      started += 1;
      const model = modelFor(lane + 1);
      const left = opts.timeoutMs - (Date.now() - start);
      callGemini({ ...opts, attempt: lane + 1, timeoutMs: Math.max(1000, left) })
        .then((r) => {
          if (done) return;
          done = true;
          timers.forEach(clearTimeout);
          resolve({ ...r, model });
        })
        .catch((e) => {
          errors.push((e as Error)?.message || "error");
          failed += 1;
          // A fast failure (503) opens the next lane at once instead of waiting for the hedge timer.
          if (!done && started < lanes && failed === started) launch(started);
          if (!done && failed >= lanes) {
            done = true;
            timers.forEach(clearTimeout);
            reject(new GeminiError(errors.join("; ")));
          }
        });
    };
    launch(0);
    for (let i = 1; i < lanes; i++) timers.push(setTimeout(() => { if (!done && started <= i) launch(started); }, hedgeMs * i));
    timers.push(setTimeout(() => {
      if (!done) { done = true; reject(new GeminiError(`no model answered in ${opts.timeoutMs} ms (${errors.join("; ") || "timeout"})`)); }
    }, opts.timeoutMs + 50));
  });
}
