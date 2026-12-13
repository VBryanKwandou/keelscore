import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const text = await readFile(path.join(process.cwd(), "data", "backtest-latest.json"), "utf8");
    return new NextResponse(text, { headers: { "content-type": "application/json" } });
  } catch {
    return NextResponse.json({ error: "backtest results not available yet" }, { status: 404 });
  }
}
