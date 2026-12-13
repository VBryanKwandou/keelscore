import { mockFetch } from "./harness";

export const MINT = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
const DAY = 86_400_000;

export function chart(days: number, startPrice: number, endPrice: number, at30: number) {
  const end = Date.UTC(2026, 11, 7);
  const prices: [number, number][] = [];
  for (let i = days - 1; i >= 0; i--) prices.push([end - i * DAY, startPrice]);
  prices[prices.length - 1][1] = endPrice;
  const idx = prices.length - 1 - 30;
  if (idx >= 0) prices[idx][1] = at30;
  return { prices, market_caps: [], total_volumes: [] };
}

export interface World {
  categories?: string[];
  mintAuthority?: string | null;
  solana?: boolean;
  searchOnly?: boolean;
}

export function coin(w: World) {
  return {
    id: "bonk", symbol: "bonk", name: "Bonk", image: { small: "img" },
    categories: w.categories ?? ["Meme", "Solana Ecosystem"],
    platforms: w.solana === false ? { ethereum: "0xabc" } : { solana: MINT },
    watchlist_portfolio_users: 150_000,
    market_data: {
      current_price: { usd: 0.00002 }, market_cap: { usd: 1_500_000_000 }, fully_diluted_valuation: { usd: 1_700_000_000 },
      total_volume: { usd: 150_000_000 }, market_cap_fdv_ratio: 0.88, price_change_percentage_30d: 12.5,
    },
  };
}

export function installWorld(w: World = {}) {
  return mockFetch((url, init) => {
    if (url.includes("mainnet") || url.includes("solana.com") || (init?.method === "POST" && !url.includes("coingecko"))) {
      return { status: 200, body: { result: { value: { owner: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", data: { parsed: { type: "mint", info: { mintAuthority: w.mintAuthority ?? null, freezeAuthority: null, supply: "1", decimals: 5 } } } } } } };
    }
    const u = new URL(url);
    const p = u.pathname.replace("/api/v3", "");
    if (p === "/coins/bonk" && !w.searchOnly) return { status: 200, body: coin(w) };
    if (p === "/coins/bonk-token" && w.searchOnly) return { status: 200, body: coin(w) };
    if (p.startsWith("/coins/") && p.split("/").length === 3 && !p.endsWith("/markets")) return { status: 404, body: { error: "coin not found" } };
    if (p === "/search") return { status: 200, body: { coins: [{ id: "bonk-token", name: "Bonk", symbol: "BONK", market_cap_rank: 60 }] } };
    if (p.endsWith("/market_chart")) return { status: 200, body: p.includes("solana") ? chart(1500, 100, 110, 100) : chart(700, 1, 1.3, 1) };
    if (p.endsWith("/info")) return { status: 200, body: { data: { attributes: { address: MINT, name: "Bonk", symbol: "BONK", coingecko_coin_id: "bonk", gt_score: 82.5, mint_authority: "no", freeze_authority: "no", holders: { count: 900000, distribution_percentage: { top_10: "28.4" } } } } } };
    if (p.endsWith("/pools")) return { status: 200, body: { data: [{ attributes: { address: "P1", name: "BONK / SOL", reserve_in_usd: "800000" }, relationships: { dex: { data: { id: "raydium" } } } }, { attributes: { address: "P2", name: "BONK / USDC", reserve_in_usd: "400000.5" } }] } };
    if (p === "/coins/categories/list") return { status: 200, body: [{ category_id: "meme-token", name: "Meme" }] };
    if (p === "/coins/markets") return { status: 200, body: [{ id: "doge", symbol: "doge", market_cap: 3e10, price_change_percentage_30d_in_currency: 5 }, { id: "bonk", symbol: "bonk", market_cap: 1.5e9, price_change_percentage_30d_in_currency: 12.5 }, { id: "wif", symbol: "wif", market_cap: 1e9, price_change_percentage_30d_in_currency: -3 }] };
    return null;
  });
}
