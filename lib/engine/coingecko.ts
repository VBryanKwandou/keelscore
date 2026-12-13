// CoinGecko Pro client. The key stays server-side: it is sent as a header and never stored,
// logged or placed in an evidence endpoint.

const BASE = "https://pro-api.coingecko.com/api/v3";
const CACHE_MS = 60_000;
const TIMEOUT_MS = 12_000;

export interface CgResult {
  ok: boolean;
  status: number;
  path: string;
  data: unknown;
  cached?: boolean;
}

const cache = new Map<string, { at: number; res: CgResult }>();
let calls = 0;

export function clearCgCache() {
  cache.clear();
}
export function cgCallCount() {
  return calls;
}

function apiKey(): string {
  return (process.env.COINGECKO_API_KEY || "").replace(/[^\x21-\x7E]/g, "");
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function once(path: string): Promise<CgResult> {
  calls += 1;
  try {
    const res = await fetch(BASE + path, {
      headers: { accept: "application/json", "x-cg-pro-api-key": apiKey() },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, path, data };
  } catch (e) {
    const name = (e as Error)?.name || "error";
    return { ok: false, status: name === "TimeoutError" || name === "AbortError" ? 408 : 0, path, data: { error: name } };
  }
}

/** GET a CoinGecko path (starting with "/"). Cached 60 s per path, one retry on 429/5xx/network error. */
export async function cgGet(path: string): Promise<CgResult> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < CACHE_MS) return { ...hit.res, cached: true };
  let res = await once(path);
  if (res.status === 429 || res.status >= 500 || res.status === 0) {
    await sleep(res.status === 429 ? 1500 : 600);
    res = await once(path);
  }
  if (res.ok || res.status === 404) cache.set(path, { at: Date.now(), res });
  return res;
}
