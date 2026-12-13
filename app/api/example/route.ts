import { NextResponse } from "next/server";
import { pickExampleMint } from "@/lib/engine/example";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const pick = await pickExampleMint();
  if (!pick) return NextResponse.json({ error: "no trending Solana token available right now" }, { status: 404 });
  return NextResponse.json({ ...pick, attribution: "Powered by CoinGecko API" });
}
