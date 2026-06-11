"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  clearAttempts,
  computeActivity,
  computeLevelStats,
  computeStreak,
  computeTopicStats,
  computeTrend,
  loadAttempts,
  PITFALL_LABELS,
  attemptScore,
  toMarkdown,
  type Attempt,
} from "@/lib/storage";
import { getQuoteById } from "@/lib/quotes";

export default function ReviewPage() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setAttempts(loadAttempts());
  }, []);

  const trend = useMemo(() => (attempts ? computeTrend(attempts) : null), [attempts]);
  const streak = useMemo(() => (attempts ? computeStreak(attempts) : null), [attempts]);
  const activity = useMemo(() => (attempts ? computeActivity(attempts, 30) : []), [attempts]);
  const levelStats = useMemo(() => (attempts ? computeLevelStats(attempts) : []), [attempts]);
  const topicStats = useMemo(() => (attempts ? computeTopicStats(attempts) : []), [attempts]);

  const best = useMemo(
    () =>
      (attempts ?? [])
        .map((a, i) => ({ a, i, s: attemptScore(a) }))
        .sort((x, y) => y.s - x.s)
        .slice(0, 3),
    [attempts]
  );
  const worst = useMemo(
    () =>
      (attempts ?? [])
        .map((a, i) => ({ a, i, s: attemptScore(a) }))
        .sort((x, y) => x.s - y.s)
        .slice(0, 3),
    [attempts]
  );

  function reset() {
    if (confirm("Clear all attempts on this device?")) {
      clearAttempts();
      setAttempts([]);
    }
  }

  function exportMarkdown() {
    if (!attempts || attempts.length === 0) return;
    const md = toMarkdown(attempts);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ratio-attempts-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    if (!attempts || attempts.length === 0) return;
    const rows = [
      ["date", "quote_id", "level", "author", "commentary", "distinction", "insight_level", "connectivity", "pitfalls", "feedback"].join(","),
    ];
    for (const a of attempts) {
      const q = getQuoteById(a.quoteId);
      const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
      rows.push(
        [
          new Date(a.at).toISOString(),
          a.quoteId,
          q?.level ?? "",
          esc(q?.author ?? ""),
          esc(a.commentary),
          a.result.distinction.pass ? "pass" : "fail",
          a.result.insight_level,
          a.result.connectivity.score,
          esc(a.result.pitfall_tags.join("|")),
          esc(a.result.overall_feedback),
        ].join(",")
      );
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ratio-attempts-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!attempts || !trend || !streak) return <p className="text-gray-500">Loading…</p>;

  if (trend.total === 0) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-3xl font-bold text-gray-900">Review</h1>
        <p className="text-gray-500">No attempts yet. Score a few quotes first.</p>
      </div>
    );
  }

  const reporterPct = Math.round(trend.reporterLean * 100);
  const analystPct = 100 - reporterPct;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold text-gray-900">Review</h1>
        <span className="text-sm text-gray-400">{trend.total} attempts</span>
      </div>

      {/* Headline stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Current streak" value={`${streak.current}d`} sub={`Longest: ${streak.longest}d`} />
        <Stat label="Days active" value={`${streak.daysActive}`} />
        <Stat label="Avg connectivity" value={`${trend.avgConnectivity.toFixed(1)}/3`} />
        <Stat label="Level 2 rate" value={`${Math.round(trend.level2Rate * 100)}%`} />
      </div>

      {/* Activity heatmap */}
      <Card title="Activity (last 30 days)">
        <Heatmap cells={activity} />
        <p className="text-xs text-gray-400">
          {activity.filter((c) => c.count > 0).length} of the last 30 days active.
        </p>
      </Card>

      {/* Reporter vs analyst */}
      <Card title="Reporter vs. Analyst">
        <div className="relative h-3 overflow-hidden rounded-full bg-gray-200">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-red-400 transition-all"
            style={{ width: `${reporterPct}%` }}
          />
          <div
            className="absolute right-0 top-0 h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${analystPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-600">
          <span>Reporter ({reporterPct}%)</span>
          <span>Analyst ({analystPct}%)</span>
        </div>
        <p className="text-sm text-gray-700">
          {reporterPct > 60
            ? "You're restating quotes more than analyzing them. Push past what the quote says into why it matters."
            : analystPct > 70
            ? "Strong analytical lean. You're making claims that go past the quote itself."
            : "Mixed. You're starting to analyze but still slipping back into summary."}
        </p>
      </Card>

      {/* Sparkline */}
      <Card title="Score over time (last 30 attempts)">
        <Sparkline values={attempts.slice(-30).map(attemptScore)} max={7} />
        <p className="text-xs text-gray-400">Each tick is one attempt, scored 0–7 (distinction + insight + connectivity).</p>
      </Card>

      {trend.total >= 10 && (
        <Card title="Improvement velocity">
          <div className="flex items-baseline gap-3">
            <span
              className={`font-mono text-3xl font-bold ${
                trend.improvement > 0 ? "text-green-600" : trend.improvement < 0 ? "text-red-600" : "text-gray-900"
              }`}
            >
              {trend.improvement > 0 ? "+" : ""}
              {trend.improvement.toFixed(1)}
            </span>
            <span className="text-sm text-gray-600">avg score change (recent 10 vs first 10)</span>
          </div>
          <p className="text-sm text-gray-700">
            {trend.improvement > 0.5
              ? "You're getting noticeably sharper. Keep going."
              : trend.improvement < -0.5
              ? "Your recent attempts are weaker than your early ones. Slow down. Try the Guide page."
              : "Roughly flat. Try harder quotes or push for thematic claims."}
          </p>
        </Card>
      )}

      <Card title="By difficulty">
        <table className="w-full text-sm text-gray-700">
          <thead>
            <tr className="border-b border-gray-200">
              {["Level", "Attempts", "Distinction", "Connectivity", "L2 rate"].map((h, i) => (
                <th key={h} className={`pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 ${i === 0 ? "text-left" : "text-right"}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {levelStats.map((s) => (
              <tr key={s.level}>
                <td className="py-2.5 font-medium">
                  L{s.level} ({s.level === 1 ? "Literal" : s.level === 2 ? "Metaphorical" : "Abstract"})
                </td>
                <td className="py-2.5 text-right">{s.attempts}</td>
                <td className="py-2.5 text-right">{s.attempts ? `${Math.round(s.distinctionRate * 100)}%` : "—"}</td>
                <td className="py-2.5 text-right">{s.attempts ? s.avgConnectivity.toFixed(1) : "—"}</td>
                <td className="py-2.5 text-right">{s.attempts ? `${Math.round(s.level2Rate * 100)}%` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {topicStats.length > 0 && (
        <Card title="By topic">
          <p className="text-xs text-gray-400">Which themes you've drilled, and how well.</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {topicStats.slice(0, 10).map((t) => (
              <div key={t.topic} className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
                <span className="font-medium text-gray-800">{t.topic}</span>
                <span className="text-xs text-gray-400">{t.attempts} × · avg {t.avgScore.toFixed(1)}/7</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title="Top pitfalls (all time)">
        {trend.topPitfalls.length === 0 ? (
          <p className="text-sm text-gray-600">No pitfalls flagged yet. Nice.</p>
        ) : (
          <ul className="space-y-2">
            {trend.topPitfalls.map((p) => (
              <li key={p.tag} className="flex items-center justify-between text-sm text-gray-700">
                <span>{PITFALL_LABELS[p.tag] ?? p.tag}</span>
                <span className="font-mono text-xs text-gray-400">×{p.count}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {trend.risingPitfalls.length > 0 && (
        <Card title="Pitfalls trending (last 10 vs earlier)">
          <ul className="space-y-2">
            {trend.risingPitfalls.map((p) => (
              <li key={p.tag} className="flex items-center justify-between text-sm text-gray-700">
                <span>{PITFALL_LABELS[p.tag] ?? p.tag}</span>
                <span className={`text-xs font-semibold ${p.delta > 0 ? "text-red-600" : "text-green-600"}`}>
                  {p.delta > 0 ? "↑" : "↓"} {Math.abs(p.delta * 100).toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Your best attempts">
          {best.length === 0 ? (
            <p className="text-sm text-gray-600">Not enough data.</p>
          ) : (
            <ul className="space-y-3">{best.map(({ a, i, s }) => <AttemptRow key={i} a={a} score={s} />)}</ul>
          )}
        </Card>
        <Card title="Worst attempts (private)">
          {worst.length === 0 ? (
            <p className="text-sm text-gray-600">Not enough data.</p>
          ) : (
            <ul className="space-y-3">{worst.map(({ a, i, s }) => <AttemptRow key={i} a={a} score={s} />)}</ul>
          )}
        </Card>
      </div>

      <Card title="Diversity">
        <div className="grid grid-cols-3 gap-3">
          <Mini label="Unique quotes" value={trend.uniqueQuotes} />
          <Mini label="Unique topics" value={trend.uniqueTopics} />
          <Mini label="Levels tried" value={`${trend.uniqueLevels} / 3`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Mini label="Avg length" value={`${Math.round(trend.avgCommentaryLength)} ch`} />
          <Mini label="Distinction (last 10)" value={`${Math.round(trend.distinctionRecent * 100)}%`} />
        </div>
      </Card>

      <Card title="Recent attempts">
        <ul className="divide-y divide-gray-100">
          {(showAll ? [...attempts].reverse() : [...attempts].reverse().slice(0, 10)).map((a, i) => (
            <li key={`${a.at}-${i}`} className="py-3">
              <AttemptRow a={a} score={attemptScore(a)} dim />
            </li>
          ))}
        </ul>
        {attempts.length > 10 && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            {showAll ? "Show fewer" : `Show all ${attempts.length}`}
          </button>
        )}
      </Card>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          onClick={exportMarkdown}
          className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Export as Markdown
        </button>
        <button
          onClick={exportCSV}
          className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Export as CSV
        </button>
        <button
          onClick={reset}
          className="ml-auto inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Clear all attempts
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-1.5 font-mono text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-gray-200 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 font-mono text-base font-bold text-gray-800">{value}</p>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-700">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Heatmap({ cells }: { cells: { date: string; count: number }[] }) {
  const max = Math.max(1, ...cells.map((c) => c.count));
  return (
    <div className="flex flex-wrap gap-1.5">
      {cells.map((c) => {
        const r = c.count === 0 ? 0 : c.count / max;
        return (
          <span
            key={c.date}
            title={`${c.date}: ${c.count} attempt${c.count === 1 ? "" : "s"}`}
            style={{
              width: 16,
              height: 16,
              borderRadius: 3,
              background: r === 0 ? "#e5e7eb" : `rgba(37,99,235,${0.2 + r * 0.8})`,
              display: "inline-block",
            }}
          />
        );
      })}
    </div>
  );
}

function Sparkline({ values, max }: { values: number[]; max: number }) {
  if (values.length < 2) return <p className="text-xs text-gray-400">Need 2+ attempts.</p>;
  const w = 600;
  const h = 64;
  const step = w / (values.length - 1);
  const points = values.map((v, i) => `${i * step},${h - (v / max) * h}`).join(" ");
  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
      <svg viewBox={`0 0 ${w} ${h}`} className="block h-16 w-full">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke="#e5e7eb" strokeWidth={1} />
        ))}
        <polyline fill="none" stroke="#2563eb" strokeWidth={2} points={points} />
        {values.map((v, i) => (
          <circle key={i} cx={i * step} cy={h - (v / max) * h} r={2.5} fill="#2563eb" />
        ))}
      </svg>
    </div>
  );
}

function AttemptRow({ a, score, dim }: { a: Attempt; score: number; dim?: boolean }) {
  const q = getQuoteById(a.quoteId);
  return (
    <div className={`text-sm ${dim ? "opacity-80" : ""}`}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif italic text-gray-800">
          "{(q?.text ?? "Generated quote").slice(0, 80)}{(q?.text?.length ?? 0) > 80 ? "…" : ""}"
        </span>
        <span className="shrink-0 font-mono text-xs text-gray-400">
          {new Date(a.at).toLocaleDateString()} · {score}/7
        </span>
      </div>
      <p className="mt-0.5 text-xs text-gray-400">"{a.commentary}"</p>
    </div>
  );
}
