// Read-only Solana mainnet RPC reader. Only getAccountInfo; no signing, no wallets.

export interface MintInfo {
  ok: boolean;
  mintAuthority: string | null | undefined; // undefined = could not read
  freezeAuthority: string | null | undefined;
  supply: string | null;
  decimals: number | null;
  owner: string | null;
  raw: unknown;
  error?: string;
}

export function rpcUrl(): string {
  return process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
}

export async function readMint(mint: string): Promise<MintInfo> {
  const fail = (error: string, raw: unknown = null): MintInfo => ({
    ok: false, mintAuthority: undefined, freezeAuthority: undefined, supply: null, decimals: null, owner: null, raw, error,
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(rpcUrl(), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: [mint, { encoding: "jsonParsed" }] }),
        signal: AbortSignal.timeout(12_000),
        cache: "no-store",
      });
      if (res.status === 429 || res.status >= 500) {
        if (attempt === 0) { await new Promise((r) => setTimeout(r, 700)); continue; }
        return fail(`rpc http ${res.status}`);
      }
      const j = (await res.json()) as {
        result?: { value?: { owner?: string; data?: { parsed?: { type?: string; info?: Record<string, unknown> } } } | null };
        error?: { message?: string };
      };
      if (j.error) return fail(j.error.message || "rpc error", j);
      const v = j.result?.value;
      if (!v) return fail("account not found", j);
      const p = v.data?.parsed;
      if (!p || p.type !== "mint" || !p.info) return fail("account is not an SPL mint", { owner: v.owner, type: p?.type ?? null });
      const info = p.info;
      return {
        ok: true,
        mintAuthority: (info.mintAuthority as string | null | undefined) ?? null,
        freezeAuthority: (info.freezeAuthority as string | null | undefined) ?? null,
        supply: (info.supply as string) ?? null,
        decimals: (info.decimals as number) ?? null,
        owner: v.owner ?? null,
        raw: { owner: v.owner, parsed: p },
      };
    } catch (e) {
      if (attempt === 0) continue;
      return fail((e as Error)?.name || "rpc error");
    }
  }
  return fail("rpc error");
}
