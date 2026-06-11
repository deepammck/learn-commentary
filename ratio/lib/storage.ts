import type { ScoreResult } from "./scorer";
import { getQuoteById } from "./quotes";

const KEY = "ratio:attempts:v1";

export type Attempt = {
  quoteId: string;
  commentary: string;
  result: ScoreResult;
  at: number;
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadAttempts(): Attempt[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attempt[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempt(a: Attempt): void {
  if (!isBrowser()) return;
  const all = loadAttempts();
  all.push(a);
  window.localStorage.setItem(KEY, JSON.stringify(all.slice(-500)));
}

export function clearAttempts(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(KEY);
}

export const PITFALL_LABELS: Record<string, string> = {
  this_shows_that: 'Filler like "this shows that"',
  circular: "Restated the quote instead of analyzing",
  summary: "Summarized the plot instead of analyzing",
  ungrounded: "Claim wasn't anchored in the quote",
  moralizing: "Generic life lesson instead of analysis",
  absolute_claim: 'Used "always" or "never" too loosely',
};

function ymd(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function attemptScore(a: Attempt): number {
  const d = a.result.distinction.pass ? 2 : 0;
  const i = a.result.insight_level === 2 ? 2 : 1;
  const c = a.result.connectivity.score;
  return d + i + c;
}

export type Streak = { current: number; longest: number; daysActive: number };

export function computeStreak(attempts: Attempt[]): Streak {
  if (attempts.length === 0) return { current: 0, longest: 0, daysActive: 0 };
  const days = new Set(attempts.map((a) => ymd(a.at)));
  const daysActive = days.size;
  const sorted = [...days].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diff === 1) {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }
  let current = 0;
  const today = new Date();
  for (let i = 0; ; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(ymd(d.getTime()))) current++;
    else break;
  }
  return { current, longest, daysActive };
}

export type ActivityCell = { date: string; count: number };

export function computeActivity(attempts: Attempt[], days = 30): ActivityCell[] {
  const counts = new Map<string, number>();
  for (const a of attempts) counts.set(ymd(a.at), (counts.get(ymd(a.at)) ?? 0) + 1);
  const out: ActivityCell[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = ymd(d.getTime());
    out.push({ date: key, count: counts.get(key) ?? 0 });
  }
  return out;
}

export type LevelStats = {
  level: 1 | 2 | 3;
  attempts: number;
  distinctionRate: number;
  avgConnectivity: number;
  level2Rate: number;
};

export function computeLevelStats(attempts: Attempt[]): LevelStats[] {
  const out: LevelStats[] = [];
  for (const lvl of [1, 2, 3] as const) {
    const subset = attempts.filter((a) => {
      const q = getQuoteById(a.quoteId);
      return q?.level === lvl;
    });
    if (subset.length === 0) {
      out.push({ level: lvl, attempts: 0, distinctionRate: 0, avgConnectivity: 0, level2Rate: 0 });
      continue;
    }
    out.push({
      level: lvl,
      attempts: subset.length,
      distinctionRate: subset.filter((a) => a.result.distinction.pass).length / subset.length,
      avgConnectivity: subset.reduce((s, a) => s + a.result.connectivity.score, 0) / subset.length,
      level2Rate: subset.filter((a) => a.result.insight_level === 2).length / subset.length,
    });
  }
  return out;
}

export type TopicStats = { topic: string; attempts: number; avgScore: number };

export function computeTopicStats(attempts: Attempt[]): TopicStats[] {
  const map = new Map<string, { count: number; total: number }>();
  for (const a of attempts) {
    const q = getQuoteById(a.quoteId);
    for (const t of q?.topics ?? []) {
      const prev = map.get(t) ?? { count: 0, total: 0 };
      prev.count++;
      prev.total += attemptScore(a);
      map.set(t, prev);
    }
  }
  return [...map.entries()]
    .map(([topic, v]) => ({ topic, attempts: v.count, avgScore: v.total / v.count }))
    .sort((a, b) => b.attempts - a.attempts);
}

export type Trend = {
  total: number;
  reporterLean: number;
  topPitfalls: { tag: string; count: number }[];
  avgConnectivity: number;
  level2Rate: number;
  avgCommentaryLength: number;
  distinctionRecent: number;
  uniqueQuotes: number;
  uniqueTopics: number;
  uniqueLevels: number;
  improvement: number;
  risingPitfalls: { tag: string; delta: number }[];
};

export function computeTrend(attempts: Attempt[]): Trend {
  if (attempts.length === 0) {
    return {
      total: 0,
      reporterLean: 0.5,
      topPitfalls: [],
      avgConnectivity: 0,
      level2Rate: 0,
      avgCommentaryLength: 0,
      distinctionRecent: 0,
      uniqueQuotes: 0,
      uniqueTopics: 0,
      uniqueLevels: 0,
      improvement: 0,
      risingPitfalls: [],
    };
  }

  const fails = attempts.filter((a) => !a.result.distinction.pass).length;
  const reporterLean = fails / attempts.length;

  const counts = new Map<string, number>();
  for (const a of attempts) {
    for (const tag of a.result.pitfall_tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  const topPitfalls = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const avgConnectivity =
    attempts.reduce((sum, a) => sum + a.result.connectivity.score, 0) / attempts.length;
  const level2Rate =
    attempts.filter((a) => a.result.insight_level === 2).length / attempts.length;

  const avgCommentaryLength =
    attempts.reduce((s, a) => s + a.commentary.length, 0) / attempts.length;

  const last10 = attempts.slice(-10);
  const distinctionRecent =
    last10.filter((a) => a.result.distinction.pass).length / last10.length;

  const uniqueQuotes = new Set(attempts.map((a) => a.quoteId)).size;
  const topicSet = new Set<string>();
  const levelSet = new Set<number>();
  for (const a of attempts) {
    const q = getQuoteById(a.quoteId);
    for (const t of q?.topics ?? []) topicSet.add(t);
    if (q) levelSet.add(q.level);
  }

  let improvement = 0;
  if (attempts.length >= 10) {
    const first = attempts.slice(0, Math.min(10, Math.floor(attempts.length / 2)));
    const recent = attempts.slice(-Math.min(10, Math.floor(attempts.length / 2)));
    const firstAvg = first.reduce((s, a) => s + attemptScore(a), 0) / first.length;
    const recentAvg = recent.reduce((s, a) => s + attemptScore(a), 0) / recent.length;
    improvement = recentAvg - firstAvg;
  }

  const risingPitfalls: { tag: string; delta: number }[] = [];
  if (attempts.length >= 10) {
    const recentCounts = new Map<string, number>();
    const earlierCounts = new Map<string, number>();
    const recent = attempts.slice(-10);
    const earlier = attempts.slice(0, -10);
    for (const a of recent)
      for (const t of a.result.pitfall_tags)
        recentCounts.set(t, (recentCounts.get(t) ?? 0) + 1);
    for (const a of earlier)
      for (const t of a.result.pitfall_tags)
        earlierCounts.set(t, (earlierCounts.get(t) ?? 0) + 1);
    const earlierRate = earlier.length || 1;
    const recentRate = recent.length || 1;
    const allTags = new Set([...recentCounts.keys(), ...earlierCounts.keys()]);
    for (const tag of allTags) {
      const r = (recentCounts.get(tag) ?? 0) / recentRate;
      const e = (earlierCounts.get(tag) ?? 0) / earlierRate;
      risingPitfalls.push({ tag, delta: r - e });
    }
    risingPitfalls.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  }

  return {
    total: attempts.length,
    reporterLean,
    topPitfalls,
    avgConnectivity,
    level2Rate,
    avgCommentaryLength,
    distinctionRecent,
    uniqueQuotes,
    uniqueTopics: topicSet.size,
    uniqueLevels: levelSet.size,
    improvement,
    risingPitfalls: risingPitfalls.slice(0, 3),
  };
}

export function toMarkdown(attempts: Attempt[]): string {
  const lines: string[] = ["# Ratio: My Attempts", ""];
  for (const a of attempts) {
    const q = getQuoteById(a.quoteId);
    const date = new Date(a.at).toISOString().slice(0, 10);
    lines.push(`## ${date} — Level ${q?.level ?? "?"}`);
    if (q) lines.push(`> ${q.text}\n> — ${q.author}, ${q.source}`);
    lines.push(`\n**Commentary:** ${a.commentary}`);
    lines.push(
      `\n**Scores:** distinction ${a.result.distinction.pass ? "pass" : "fail"}, insight L${a.result.insight_level}, connectivity ${a.result.connectivity.score}/3`
    );
    lines.push(`\n**Feedback:** ${a.result.overall_feedback}`);
    if (a.result.pitfall_tags.length) lines.push(`\n**Pitfalls:** ${a.result.pitfall_tags.join(", ")}`);
    lines.push("\n---\n");
  }
  return lines.join("\n");
}
