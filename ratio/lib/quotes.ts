import quotesData from "@/data/quotes.json";

export type InterpretiveNote = {
  obvious_reading: string;
  subtle_reading: string;
  key_language: string[];
  common_traps: string[];
};

export type Quote = {
  id: string;
  level: 1 | 2 | 3;
  author: string;
  source: string;
  text: string;
  thesis: string;
  topics?: string[];
  interpretive?: InterpretiveNote;
};

export const ALL_TOPICS = [
  "mortality",
  "ambition",
  "duty",
  "identity",
  "freedom",
  "love",
  "power",
  "suffering",
  "memory",
  "time",
  "faith",
  "fear",
  "knowledge",
  "nature",
  "self",
  "society",
  "art",
  "language",
  "illusion",
  "courage",
  "morality",
  "perception",
  "hope",
  "race",
  "gender",
  "meaning",
] as const;

const all = quotesData as Quote[];

export function quotesByLevel(level: 1 | 2 | 3): Quote[] {
  return all.filter((q) => q.level === level);
}

export function pickRandom(
  level: 1 | 2 | 3,
  excludeIds: string[] = [],
  topicFilter?: string | null
): Quote {
  let pool = quotesByLevel(level);
  if (topicFilter) {
    pool = pool.filter((q) => (q.topics ?? []).includes(topicFilter));
  }
  const fresh = pool.filter((q) => !excludeIds.includes(q.id));
  const source = fresh.length > 0 ? fresh : pool.length > 0 ? pool : quotesByLevel(level);
  return source[Math.floor(Math.random() * source.length)];
}

export function availableTopics(level?: 1 | 2 | 3): string[] {
  const pool = level ? quotesByLevel(level) : all;
  const set = new Set<string>();
  for (const q of pool) for (const t of q.topics ?? []) set.add(t);
  return [...set].sort();
}

export function getQuoteById(id: string): Quote | undefined {
  return all.find((q) => q.id === id);
}
