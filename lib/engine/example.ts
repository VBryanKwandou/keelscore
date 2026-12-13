// Picks a fresh Solana memecoin mint from CoinGecko onchain trending pools (or new pools as fallback).

import { cgGet } from "./coingecko";

const SKIP = new Set([
  "So11111111111111111111111111111111111111112", // wSOL
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", // JUP
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", // BONK
]);

export interface ExamplePick {
  mint: string;
  name: string | null;
  pool: string | null;
  source: string;
}

export async function pickExampleMint(): Promise<ExamplePick | null> {
  for (const path of ["/onchain/networks/solana/trending_pools?page=1", "/onchain/networks/solana/new_pools?page=1"]) {
    const r = await cgGet(path);
    const list: any[] = Array.isArray((r.data as any)?.data) ? (r.data as any).data : [];
    for (const p of list) {
      const raw: string = p?.relationships?.base_token?.data?.id || "";
      const mint = raw.startsWith("solana_") ? raw.slice(7) : "";
      if (!mint || SKIP.has(mint) || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint)) continue;
      const name = typeof p?.attributes?.name === "string" ? p.attributes.name.split(" / ")[0] : null;
      return { mint, name, pool: p?.attributes?.address ?? null, source: path.split("?")[0] };
    }
  }
  return null;
}
