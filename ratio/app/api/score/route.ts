import { NextRequest, NextResponse } from "next/server";
import { scoreCommentary } from "@/lib/scorer";
import { getQuoteById } from "@/lib/quotes";
import type { InterpretiveNote } from "@/lib/quotes";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { quote, commentary, thesis, intent, quoteId, interpretive } = await req.json();
    if (typeof quote !== "string" || typeof commentary !== "string") {
      return NextResponse.json({ error: "quote and commentary must be strings" }, { status: 400 });
    }
    if (commentary.trim().length < 5) {
      return NextResponse.json({ error: "commentary too short" }, { status: 400 });
    }

    let note: InterpretiveNote | undefined;
    if (interpretive && typeof interpretive.subtle_reading === "string") {
      note = interpretive as InterpretiveNote;
    } else if (typeof quoteId === "string") {
      note = getQuoteById(quoteId)?.interpretive;
    }

    const result = await scoreCommentary(quote, commentary, {
      thesis: typeof thesis === "string" && thesis.trim() ? thesis.trim() : undefined,
      intent: typeof intent === "string" && intent.trim() ? intent.trim().slice(0, 240) : undefined,
      interpretive: note,
    });
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
