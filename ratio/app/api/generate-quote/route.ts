import { NextRequest, NextResponse } from "next/server";
import { generateQuote } from "@/lib/generator";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { level } = await req.json();
    const lvl = Number(level);
    if (lvl !== 1 && lvl !== 2 && lvl !== 3) {
      return NextResponse.json({ error: "level must be 1, 2, or 3" }, { status: 400 });
    }
    const quote = await generateQuote(lvl as 1 | 2 | 3);
    return NextResponse.json(quote);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "unknown error" }, { status: 500 });
  }
}
