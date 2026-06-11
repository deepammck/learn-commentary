import Groq from "groq-sdk";

export type Reveal = {
  context: string;
  authors_move: string;
  what_to_notice: string[];
};

const SYSTEM_PROMPT = `You are a literature teacher. A student is about to write commentary on a quote. They have asked for context and clues on what the author is doing.

VOICE RULES:
- Plain English. Short sentences. No em dashes. No filler.

Respond with ONLY a JSON object:

{
  "context": "<2-3 sentences of context. Where this quote sits in the work or the author's life. Why the author wrote it.>",
  "authors_move": "<2-3 sentences naming what the author is DOING with this quote. Not what it means. What rhetorical, structural, or imagistic move they are making.>",
  "what_to_notice": ["<3 specific things in the quote a strong reader would notice: a word choice, an image, a turn, a contradiction, a sound, a structure>", "<...>", "<...>"]
}

Do NOT give the student the thesis or the commentary. Give them the tools to write their own.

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

export async function reveal(quote: string, author: string, source: string): Promise<Reveal> {
  const completion = await getClient().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 600,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `QUOTE:\n"${quote}"\n\nAUTHOR: ${author}\nSOURCE: ${source}\n\nReveal the author's move. Return ONLY the JSON object.`,
      },
    ],
  });
  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("Empty response from model");
  const parsed = JSON.parse(text) as Reveal;
  parsed.what_to_notice = Array.isArray(parsed.what_to_notice) ? parsed.what_to_notice : [];
  return parsed;
}
