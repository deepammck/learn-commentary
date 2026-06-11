import Groq from "groq-sdk";
import type { Quote } from "./quotes";

const SYSTEM_PROMPT = `You generate ORIGINAL quotes for a writing-commentary drill. The quote must NOT be a real quote from a real author. You make it up.

VOICE RULES:
- Plain English. Short sentences. No em dashes. No filler.
- The quote should sound like something a thoughtful writer might say. It must have enough surface meaning to invite analysis.

Respond with ONLY a JSON object in this exact shape:

{
  "text": "<the original quote, 1 to 3 sentences>",
  "thesis": "<one thematic claim a student could support using this quote. 1 to 2 sentences. Plain language.>"
}

Levels of difficulty:
- 1 (Literal): a clear statement that says something direct about life, courage, fear, work, love, etc. The reader can grasp it on first pass. Example shape: "A person who refuses to be small is the hardest kind to govern."
- 2 (Metaphorical): uses image, metaphor, or compressed poetry. The reader has to interpret. Example shape: "The window remembers every face that ever looked through it, but it never says which one stayed."
- 3 (Abstract): philosophical or aphoristic. Trades in big ideas like consciousness, time, freedom, meaning. Example shape: "We mistake the absence of pain for happiness, and the absence of certainty for doubt."

Generate one quote at the requested level. Make it fresh. Avoid clichés. Make the thesis specific to the quote you just wrote, not generic.

Return ONLY the JSON object.`;

let client: Groq | null = null;
function getClient(): Groq {
  if (!client) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not set");
    client = new Groq({ apiKey });
  }
  return client;
}

export async function generateQuote(level: 1 | 2 | 3): Promise<Quote> {
  const completion = await getClient().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 1.0,
    max_tokens: 400,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Generate one original quote at level ${level}. Return ONLY the JSON object.`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("Empty response from model");
  const parsed = JSON.parse(text) as { text: string; thesis: string };

  return {
    id: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    level,
    author: "Original",
    source: "AI-generated",
    text: parsed.text,
    thesis: parsed.thesis,
  };
}
