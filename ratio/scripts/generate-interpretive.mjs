// Populate `interpretive` notes on every quote in data/quotes.json.
// Idempotent — skips quotes that already have a non-empty `interpretive` block.
// Usage: GROQ_API_KEY=... node scripts/generate-interpretive.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Groq from "groq-sdk";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, "..", "data", "quotes.json");

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
  // Try .env.local
  const envPath = path.join(__dirname, "..", ".env.local");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
      const m = line.match(/^\s*GROQ_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) process.env.GROQ_API_KEY = m[1].replace(/^["']|["']$/g, "");
    }
  }
}
if (!process.env.GROQ_API_KEY) {
  console.error("GROQ_API_KEY not set. Put it in .env.local or pass it inline.");
  process.exit(1);
}

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are a literary close-reader writing notes for a writing-coach app. You will be given ONE quote in isolation (no student input). Your job is to read the quote on its own terms and produce notes a grader can use to tell pattern matching apart from real interpretation.

VOICE: plain English, short sentences, no academic mush, no em dashes.

Return ONLY this JSON shape, nothing else:

{
  "obvious_reading": "<1-2 sentences. The reading most students will land on. The paraphrase. The first thing anyone sees. Be specific about what that surface claim is.>",
  "subtle_reading": "<1-2 sentences. The reading the quote actually rewards. The move that is NOT a paraphrase. Anchor it in particular language. This is what 'real analysis' of this quote looks like.>",
  "key_language": ["<2-4 specific words, images, or structural choices from the quote that matter. Single words or short phrases. Quote them verbatim from the text.>"],
  "common_traps": ["<2-3 specific misreadings or empty moves a student is likely to make on THIS quote. Each one sentence. Be concrete — name the false move, not 'generic restatement'.>"]
}

The subtle_reading must NOT be a restatement of obvious_reading. If you can't find a meaningful gap between them, the quote is probably weaker than you thought — push harder on what is specifically chosen in the language.`;

async function generateOne(quote) {
  const userMsg = `QUOTE: "${quote.text}"
AUTHOR: ${quote.author}
SOURCE: ${quote.source}

Read this quote closely. Produce the JSON notes.`;
  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 800,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMsg },
    ],
  });
  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("empty response");
  const parsed = JSON.parse(text);
  if (
    typeof parsed.obvious_reading !== "string" ||
    typeof parsed.subtle_reading !== "string" ||
    !Array.isArray(parsed.key_language) ||
    !Array.isArray(parsed.common_traps)
  ) {
    throw new Error("malformed interpretive block");
  }
  return {
    obvious_reading: parsed.obvious_reading.trim(),
    subtle_reading: parsed.subtle_reading.trim(),
    key_language: parsed.key_language.map((s) => String(s).trim()).filter(Boolean).slice(0, 4),
    common_traps: parsed.common_traps.map((s) => String(s).trim()).filter(Boolean).slice(0, 3),
  };
}

function hasInterpretive(q) {
  return (
    q.interpretive &&
    typeof q.interpretive.obvious_reading === "string" &&
    q.interpretive.obvious_reading.length > 0
  );
}

async function run() {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  const quotes = JSON.parse(raw);
  const todo = quotes.filter((q) => !hasInterpretive(q));
  console.log(`${quotes.length} total quotes, ${todo.length} need interpretive notes.`);

  let done = 0;
  const CONCURRENCY = 4;
  const queue = [...todo];

  async function worker(id) {
    while (queue.length > 0) {
      const q = queue.shift();
      if (!q) return;
      let attempts = 0;
      const MAX = 5;
      while (attempts < MAX) {
        attempts++;
        try {
          const note = await generateOne(q);
          q.interpretive = note;
          done++;
          fs.writeFileSync(DATA_PATH, JSON.stringify(quotes, null, 2));
          console.log(`[${done}/${todo.length}] ${q.id} ${q.author}: ${note.subtle_reading.slice(0, 80)}...`);
          break;
        } catch (err) {
          const msg = err?.message ?? String(err);
          const rateLimited = msg.includes("429") || msg.toLowerCase().includes("rate limit");
          if (attempts >= MAX) {
            console.error(`[w${id}] ${q.id} giving up after ${attempts}: ${msg.slice(0, 120)}`);
            break;
          }
          const waitMs = rateLimited ? 8000 + attempts * 4000 : 1500 * attempts;
          console.error(`[w${id}] ${q.id} attempt ${attempts} failed (${rateLimited ? "rate" : "err"}); waiting ${waitMs}ms`);
          await new Promise((r) => setTimeout(r, waitMs));
        }
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
  console.log(`Done. Wrote ${done} interpretive blocks to ${DATA_PATH}.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
