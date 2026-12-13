import { NextResponse } from "next/server";
import { analyze, NotFoundError } from "@/lib/engine/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  let query = "";
  try {
    const body = (await req.json()) as { query?: unknown };
    query = typeof body.query === "string" ? body.query.trim() : "";
  } catch {
    return NextResponse.json({ error: "Body must be JSON: { \"query\": string }" }, { status: 400 });
  }
  if (!query || query.length > 100) {
    return NextResponse.json({ error: "query must be 1 to 100 characters" }, { status: 400 });
  }
  try {
    const report = await analyze(query);
    return NextResponse.json(report);
  } catch (e) {
    if (e instanceof NotFoundError) return NextResponse.json({ error: e.message }, { status: 404 });
    return NextResponse.json({ error: "Analysis failed: " + ((e as Error)?.message || "unknown error") }, { status: 500 });
  }
}
