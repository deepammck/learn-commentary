import Groq from "groq-sdk";
import type { InterpretiveNote } from "@/lib/quotes";

export type CitedIssue = { student_phrase: string; problem: string };

export type Reasoning = {
  student_claim: string;
  claim_is_in_quote_literally: boolean;
  claim_supported_by_quote_evidence: string;
  anchor_word: string;
  where_on_gradient: "obvious" | "between" | "subtle";
  trap_landed_in: string;
  if_correct_what_should_be_true: string;
  intent_vs_landing: string;
};

export type SelfCheck = {
  strongest_counterargument: string;
  counterargument_holds: boolean;
  adjustment: string;
};

export type ScoreMode = "critique" | "push";

export type ScoreResult = {
  mode: ScoreMode;
  reasoning?: Reasoning;
  distinction: { pass: boolean; note: string };
  insight_level: 1 | 2;
  connectivity: { score: 0 | 1 | 2 | 3; note: string };
  pitfall_tags: string[];
  overall_feedback: string;
  // critique mode
  cited_issues?: CitedIssue[];
  exemplar?: string;
  next_time?: string;
  // push mode
  next_move?: string;
  self_check?: SelfCheck;
  // surfaced to UI for transparency
  interpretive_used?: InterpretiveNote;
};

const VALID_PITFALLS = [
  "this_shows_that",
  "circular",
  "summary",
  "ungrounded",
  "moralizing",
  "absolute_claim",
] as const;

const SYSTEM_PROMPT = `You are a Jane Schaffer writing coach. You grade ONE piece of student commentary on ONE quote. The goal is to teach students to move from "what the quote says" to "why it matters."

You will be handed an INTERPRETIVE BASELINE for this specific quote: the obvious reading most students land on, the subtle reading the quote actually rewards, key language, and common traps. You grade the student RELATIVE TO THIS BASELINE, not against a generic rubric. If the student's commentary tracks the subtle reading or moves toward it, that is real analysis. If it sits on the obvious reading or falls into one of the named traps, that is pattern matching.

If the student supplies an INTENT line, treat their commentary as an attempt at THAT specific argument. Your feedback must respond to the intent: did they execute it, did they drift, is the intent itself trap-shaped? Do not ignore intent. Do not grade the intent — grade whether the commentary lands it.

VOICE:
- Plain English. Short sentences. Talk to the student like a smart friend who reads books.
- No em dashes. No academic mush. "The author uses," not "the author employs."
- No filler. Be direct.

---

HOW YOU GRADE

Three stages. Reasoning, then scores, then self-check. The scores must follow from the reasoning.

STAGE 1 — REASONING:
- student_claim: Quote the SPECIFIC claim the commentary makes, verbatim. If the commentary makes no claim, say "no claim, only description."
- claim_is_in_quote_literally: true ONLY IF the student's claim restates what the quote already says in different words.
- claim_supported_by_quote_evidence: the specific words/images in the quote that support the claim, or "none."
- anchor_word: the single most important word from the quote the commentary uses or implies, or "none."
- where_on_gradient: "obvious" if the commentary sits at or below the baseline's obvious_reading; "between" if it pushes past obvious but stops short of subtle; "subtle" if it tracks or extends the baseline's subtle_reading.
- trap_landed_in: name the specific trap from the baseline's common_traps the student fell into, in your own words. If none, say "none."
- if_correct_what_should_be_true: an observable consequence if the student's claim is right. Tests whether the claim is even falsifiable.
- intent_vs_landing: ONE sentence. If intent was given: did the commentary execute that intent, drift, or pursue something else? If no intent given: say "no intent given."

STAGE 2 — SCORE (follow from stage 1):
- distinction.pass: TRUE only if claim_is_in_quote_literally is false AND claim_supported_by_quote_evidence is not "none."
- insight_level: 1 if the claim is about plot/surface meaning; 2 if it connects to a larger idea (mortality, ambition, identity, power, freedom, language, time, perception, etc.) with reach beyond the immediate text.
- connectivity.score: 0 = ignores quote; 1 = vague reference; 2 = anchored in a general image; 3 = anchored in a particular word or phrase, with anchor_word named and used.

STAGE 3 — SELF-CHECK:
- strongest_counterargument: the best honest case against your grade.
- counterargument_holds: true if it should change your grade.
- adjustment: what you changed, or "none." If it holds, adjust the scores BEFORE returning.

---

MODE — this is critical

Decide mode AFTER scoring:
- "push" if distinction.pass is TRUE AND connectivity.score >= 2 AND insight_level === 2.
- "critique" otherwise.

In "push" mode, the student already did real analysis. Do NOT show them what good commentary looks like — they wrote it. Instead extend their own move one level further. The "next_move" field is ONE sentence that takes their insight and asks the next question, or names the second-order claim hiding behind theirs.

In "critique" mode, the student needs help. Fill cited_issues, exemplar, next_time. The exemplar must reference the SUBTLE reading from the interpretive baseline, not a generic Jane Schaffer template.

---

PITFALL TAGS — substance, not surface:
- "circular": claim could be substituted for the quote with no information loss.
- "summary": describes events, not meaning.
- "ungrounded": valid claim, but not derived from THIS quote's language.
- "moralizing": general life lesson that could be appended to many quotes.
- "absolute_claim": sweeping always/never claim beyond what the quote supports.
- "this_shows_that": leans on dead connector phrases. STYLE FLAG ONLY. Do not lower scores for this.

Only flag a tag if the SUBSTANTIVE test fits. Phrasing alone is not enough.

---

OUTPUT — return ONLY this JSON, no prose:

{
  "mode": "critique" | "push",
  "reasoning": {
    "student_claim": "...",
    "claim_is_in_quote_literally": <bool>,
    "claim_supported_by_quote_evidence": "...",
    "anchor_word": "...",
    "where_on_gradient": "obvious" | "between" | "subtle",
    "trap_landed_in": "...",
    "if_correct_what_should_be_true": "...",
    "intent_vs_landing": "..."
  },
  "distinction": { "pass": <bool>, "note": "<1 sentence, cite the baseline or reasoning>" },
  "insight_level": 1 | 2,
  "connectivity": { "score": 0|1|2|3, "note": "<1 sentence>" },
  "pitfall_tags": [...],
  "overall_feedback": "<1 sentence the student sees first>",
  "cited_issues": [ { "student_phrase": "<exact>", "problem": "<1-2 sentences>" } ],
  "exemplar": "<2-3 sentences. CRITIQUE MODE ONLY. Must echo the subtle_reading from the baseline and reference particular language from the quote.>",
  "next_time": "<2-3 sentences of specific actionable advice. CRITIQUE MODE ONLY.>",
  "next_move": "<1 sentence. PUSH MODE ONLY. Extend the student's own insight; do not restate it.>",
  "self_check": {
    "strongest_counterargument": "...",
    "counterargument_holds": <bool>,
    "adjustment": "..."
  }
}

In "push" mode set cited_issues to [], exemplar to "", next_time to "". In "critique" mode set next_move to "".

Be strict in scoring. Be warm in tone. Cite the baseline, not the rubric.`;

function formatBaseline(note: InterpretiveNote | undefined): string {
  if (!note) {
    return `INTERPRETIVE BASELINE: (none provided — read the quote yourself before grading. Resist generic moves. Push past the obvious paraphrase.)`;
  }
  return `INTERPRETIVE BASELINE FOR THIS QUOTE
- Obvious reading (what most students land on): ${note.obvious_reading}
- Subtle reading (what the quote actually rewards): ${note.subtle_reading}
- Key language: ${note.key_language.join(", ")}
- Common traps:
${note.common_traps.map((t) => `  - ${t}`).join("\n")}`;
}

const CLOSE_READ_SYSTEM = `You are a literary close-reader. You are given ONE quote in isolation. Produce notes a grader can use. Plain English, no academic mush. Return ONLY the JSON.

{
  "obvious_reading": "<1-2 sentences. The paraphrase. What most students will land on.>",
  "subtle_reading": "<1-2 sentences. The move the quote actually rewards, anchored in particular language. Must differ meaningfully from obvious_reading.>",
  "key_language": ["<2-4 specific words or short phrases from the quote>"],
  "common_traps": ["<2-3 specific misreadings of THIS quote>"]
}`;

let client: Groq | null = null;
function getClient(): Groq {
  if (!client) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GROQ_API_KEY is not set. Get a free key at https://console.groq.com/keys and put it in .env.local"
      );
    }
    client = new Groq({ apiKey });
  }
  return client;
}

async function closeReadQuote(quote: string): Promise<InterpretiveNote> {
  const completion = await getClient().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 700,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: CLOSE_READ_SYSTEM },
      { role: "user", content: `QUOTE: "${quote}"\n\nRead it closely. Produce the JSON.` },
    ],
  });
  const text = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(text);
  return {
    obvious_reading: String(parsed.obvious_reading ?? "").trim(),
    subtle_reading: String(parsed.subtle_reading ?? "").trim(),
    key_language: Array.isArray(parsed.key_language)
      ? parsed.key_language.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 4)
      : [],
    common_traps: Array.isArray(parsed.common_traps)
      ? parsed.common_traps.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 3)
      : [],
  };
}

export type ScoreOptions = {
  thesis?: string;
  intent?: string;
  interpretive?: InterpretiveNote;
};

export async function scoreCommentary(
  quote: string,
  commentary: string,
  opts: ScoreOptions = {}
): Promise<ScoreResult> {
  let note = opts.interpretive;
  if (!note || !note.subtle_reading) {
    // Fallback close-reading pass for quotes without baked-in notes (e.g., AI-generated).
    try {
      note = await closeReadQuote(quote);
    } catch {
      note = undefined;
    }
  }

  const baselineBlock = formatBaseline(note);
  const thesisBlock = opts.thesis
    ? `\n\nTHESIS the student is supporting: "${opts.thesis}"\nThe commentary must build a bridge from the quote to this thesis.`
    : "";
  const intentBlock = opts.intent
    ? `\n\nSTUDENT INTENT (what they say they were trying to argue): "${opts.intent}"\nRespond to this intent. Did the commentary execute it?`
    : "";

  const userContent = `${baselineBlock}

QUOTE:
"${quote}"${thesisBlock}${intentBlock}

STUDENT COMMENTARY:
"${commentary}"

Grade this commentary against the baseline. Reason first, then score, then self-check. Then choose mode. Return ONLY the JSON.`;

  const completion = await getClient().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.3,
    max_tokens: 2500,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("Empty response from model");
  const parsed = JSON.parse(text) as ScoreResult;

  parsed.insight_level = (Number(parsed.insight_level) === 2 ? 2 : 1);
  const cs = Number(parsed.connectivity?.score);
  parsed.connectivity.score = ((cs >= 0 && cs <= 3 ? cs : 0) as 0 | 1 | 2 | 3);
  parsed.pitfall_tags = (parsed.pitfall_tags ?? []).filter((t): t is string =>
    (VALID_PITFALLS as readonly string[]).includes(t)
  );
  parsed.cited_issues = Array.isArray(parsed.cited_issues) ? parsed.cited_issues : [];
  parsed.exemplar = parsed.exemplar ?? "";
  parsed.next_time = parsed.next_time ?? "";
  parsed.next_move = parsed.next_move ?? "";

  if (parsed.reasoning) {
    if (parsed.reasoning.claim_is_in_quote_literally === true && parsed.distinction.pass === true) {
      parsed.distinction.pass = false;
      parsed.distinction.note = `${parsed.distinction.note} (auto-adjusted: the claim restates the quote literally.)`;
    }
    if ((parsed.reasoning.anchor_word ?? "").toLowerCase() === "none" && parsed.connectivity.score > 1) {
      parsed.connectivity.score = 1;
      parsed.connectivity.note = `${parsed.connectivity.note} (auto-adjusted: no specific anchor word was named.)`;
    }
  }

  // Enforce mode consistency with final scores.
  const earnsPush =
    parsed.distinction.pass === true &&
    parsed.connectivity.score >= 2 &&
    parsed.insight_level === 2;
  parsed.mode = earnsPush ? "push" : "critique";
  if (parsed.mode === "push") {
    parsed.cited_issues = [];
    parsed.exemplar = "";
    parsed.next_time = "";
    if (!parsed.next_move) {
      parsed.next_move = "Take your move one step further: what does this insight commit you to about the rest of the work?";
    }
  } else {
    parsed.next_move = "";
  }

  if (note) parsed.interpretive_used = note;

  return parsed;
}

const FOLLOWUP_SYSTEM = `You are a writing coach in a brief follow-up exchange. You just graded the student's commentary. They have written back to you in one short message — clarifying intent, pushing back, or asking why.

You will be given: the quote, the interpretive baseline you used, the student's original commentary, your prior reasoning, and the student's reply.

Respond in 1-3 sentences. Plain English, no em dashes, no academic mush.

RULES:
- If the student is right and your grade missed something, concede it specifically. Say what you got wrong.
- If they are wrong, push back specifically. Name what they said and why the baseline does not support it.
- Reference the actual baseline (subtle reading, key language, traps). Do NOT fall back on rubric labels.
- Do NOT re-grade. Do NOT produce a new exemplar. Do NOT lecture.
- One exchange only. End your reply somewhere a student can actually move forward from.

Return only the reply text, no JSON, no preamble.`;

export type FollowupInput = {
  quote: string;
  commentary: string;
  intent?: string;
  priorResult: ScoreResult;
  studentReply: string;
};

export async function coachFollowup(input: FollowupInput): Promise<string> {
  const note = input.priorResult.interpretive_used;
  const baselineBlock = formatBaseline(note);
  const reasoningBlock = input.priorResult.reasoning
    ? `\nPRIOR REASONING:\n- student_claim: ${input.priorResult.reasoning.student_claim}\n- where_on_gradient: ${input.priorResult.reasoning.where_on_gradient}\n- trap_landed_in: ${input.priorResult.reasoning.trap_landed_in}\n- intent_vs_landing: ${input.priorResult.reasoning.intent_vs_landing}`
    : "";
  const gradeBlock = `\nPRIOR GRADE: distinction=${input.priorResult.distinction.pass ? "pass" : "fail"}, insight=L${input.priorResult.insight_level}, connectivity=${input.priorResult.connectivity.score}/3, mode=${input.priorResult.mode}.`;
  const intentBlock = input.intent ? `\nSTUDENT INTENT: "${input.intent}"` : "";

  const userContent = `${baselineBlock}

QUOTE: "${input.quote}"${intentBlock}

STUDENT COMMENTARY: "${input.commentary}"
${gradeBlock}${reasoningBlock}

STUDENT REPLY: "${input.studentReply}"

Respond in 1-3 sentences. Concede specifically if they are right, push back specifically if they are wrong. Cite the baseline, not the rubric.`;

  const completion = await getClient().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 350,
    messages: [
      { role: "system", content: FOLLOWUP_SYSTEM },
      { role: "user", content: userContent },
    ],
  });
  return (completion.choices[0]?.message?.content ?? "").trim();
}
