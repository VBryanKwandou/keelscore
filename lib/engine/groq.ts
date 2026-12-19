// Groq lane (OpenAI-compatible API) for the same agent loop. It converts the Gemini-style conversation the
// agents keep into chat messages and converts the answer back, so the loop does not know which provider replied.
// The key is read at call time and only sent as a header.

import { GeminiError, type Content, type FunctionDecl, type GeminiReply, type Part } from "./gemini";

export function groqKey(): string {
  return (process.env.GROQ_API_KEY || "").replace(/[^\x21-\x7E]/g, "");
}
export function groqModel(): string {
  return process.env.GROQ_MODEL || "openai/gpt-oss-120b";
}

// Gemini 3 rejects replayed function calls that carry no thought signature. This documented placeholder marks
// a call written by another model, so a later step can go back to Gemini with the same conversation.
const FOREIGN_SIGNATURE = "skip_thought_signature_validator";

interface ToolCall { id: string; type: "function"; function: { name: string; arguments: string } }
export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

/** Gemini contents → OpenAI chat messages. Tool results are matched to calls by order, as the loop writes them. */
export function toChatMessages(system: string, contents: Content[]): ChatMessage[] {
  const out: ChatMessage[] = [{ role: "system", content: system }];
  let open: string[] = [];
  contents.forEach((c, n) => {
    const text = c.parts.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("");
    if (c.role === "model") {
      const calls = c.parts.filter((p) => p.functionCall).map((p, k): ToolCall => ({
        id: `call_${n}_${k}`, type: "function",
        function: { name: p.functionCall!.name, arguments: JSON.stringify(p.functionCall!.args || {}) },
      }));
      open = calls.map((x) => x.id);
      out.push({ role: "assistant", content: text || null, ...(calls.length ? { tool_calls: calls } : {}) });
      return;
    }
    for (const p of c.parts) {
      if (p.functionResponse) out.push({ role: "tool", tool_call_id: open.shift() || `call_${n}`, content: JSON.stringify(p.functionResponse.response) });
    }
    if (text) out.push({ role: "user", content: text });
  });
  return out;
}

export async function callGroq(opts: {
  system: string; contents: Content[]; tools?: FunctionDecl[]; json?: boolean; timeoutMs: number; model: string;
}): Promise<GeminiReply> {
  const { model } = opts;
  const body: Record<string, unknown> = {
    model,
    messages: toChatMessages(opts.system, opts.contents),
    temperature: 0.2,
    max_completion_tokens: 2500,
    ...(/gpt-oss/.test(model) ? { reasoning_effort: "low", include_reasoning: false } : {}),
    ...(opts.tools?.length ? { tools: opts.tools.map((t) => ({ type: "function", function: t })), tool_choice: "auto" } : {}),
    ...(opts.json && !opts.tools?.length ? { response_format: { type: "json_object" } } : {}),
  };
  const send = (b: Record<string, unknown>) =>
    fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${groqKey()}` },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(Math.max(1000, opts.timeoutMs)),
      cache: "no-store",
    });
  let res: Response;
  try {
    res = await send(body);
    // Asked for a JSON answer while tools are on, gpt-oss calls a tool named "json" that does not exist and
    // Groq answers 400. Asking again with tools off returns the answer itself.
    if (res.status === 400 && opts.tools?.length) res = await send({ ...body, tool_choice: "none" });
  } catch (e) {
    throw new GeminiError(`${model}: request failed: ${(e as Error)?.name || "error"}`);
  }
  if (!res.ok) throw new GeminiError(`${model}: http ${res.status}`);
  const j = (await res.json()) as { choices?: { message?: { content?: string | null; tool_calls?: ToolCall[] }; finish_reason?: string }[] };
  const m = j.choices?.[0]?.message;
  const text = m?.content || "";
  const calls = (m?.tool_calls || []).map((c) => {
    let args: Record<string, unknown> = {};
    try {
      args = JSON.parse(c.function.arguments || "{}") as Record<string, unknown>;
    } catch {
      // Malformed arguments reach the tool as {}; the tool refuses them and the model can try again.
    }
    return { name: c.function.name, args };
  });
  if (!text && !calls.length) throw new GeminiError(`${model} returned no content (${j.choices?.[0]?.finish_reason || "unknown"})`);
  const parts: Part[] = [];
  if (text) parts.push({ text });
  for (const c of calls) parts.push({ functionCall: { name: c.name, args: c.args }, thoughtSignature: FOREIGN_SIGNATURE });
  return { content: { role: "model", parts }, text, calls };
}
