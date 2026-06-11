import { NextRequest, NextResponse } from "next/server";
import { coachFollowup } from "@/lib/scorer";
import type { ScoreResult } from "@/lib/scorer";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { quote, commentary, intent, priorResult, studentReply } = await req.json();
    if (typeof quote !== "string" || typeof commentary !== "string" || typeof studentReply !== "string") {
      return NextResponse.json({ error: "quote, commentary, studentReply must be strings" }, { status: 400 });
    }
    if (studentReply.trim().length < 3) {
      return NextResponse.json({ error: "reply too short" }, { status: 400 });
    }
    if (!priorResult || typeof priorResult !== "object") {
      return NextResponse.json({ error: "priorResult required" }, { status: 400 });
    }
    const reply = await coachFollowup({
      quote,
      commentary,
      intent: typeof intent === "string" && intent.trim() ? intent.trim() : undefined,
      priorResult: priorResult as ScoreResult,
      studentReply: studentReply.trim().slice(0, 600),
    });
    return NextResponse.json({ coach_reply: reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
