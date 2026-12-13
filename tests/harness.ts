// Tiny test harness: no framework, plain tsx.

export interface Case {
  name: string;
  fn: () => void | Promise<void>;
}

export const cases: Case[] = [];

export function test(name: string, fn: () => void | Promise<void>) {
  cases.push({ name, fn });
}

export function eq<T>(actual: T, expected: T, msg = "") {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${msg} expected ${b}, got ${a}`);
}

export function ok(cond: unknown, msg = "assertion failed") {
  if (!cond) throw new Error(msg);
}

type Route = (url: string, init?: RequestInit) => { status: number; body: unknown } | null;

/** Replaces global fetch with a router. Returns the list of requested URLs. */
export function mockFetch(route: Route): string[] {
  const seen: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    seen.push(url);
    const r = route(url, init) ?? { status: 404, body: { error: "not found" } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  return seen;
}
