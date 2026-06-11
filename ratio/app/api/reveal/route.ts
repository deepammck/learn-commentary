import { NextRequest, NextResponse } from "next/server";
import { reveal } from "@/lib/reveal";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { quote, author, source } = await req.json();
    if (typeof quote !== "string") {
      return NextResponse.json({ error: "quote required" }, { status: 400 });
    }
    const result = await reveal(quote, author ?? "Unknown", source ?? "Unknown");
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "unknown error" }, { status: 500 });
  }
}
