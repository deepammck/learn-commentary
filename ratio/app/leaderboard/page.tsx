"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchLeaderboard, type LeaderboardEntry } from "@/lib/leaderboard";
import { computeStreak, loadAttempts, attemptScore } from "@/lib/storage";
import { loadSettings } from "@/lib/settings";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    const attempts = loadAttempts();
    const settings = loadSettings();
    const recent = attempts.slice(-50);
    const compositeScore = recent.reduce((s, a) => s + attemptScore(a), 0);
    const avgScore = recent.length ? compositeScore / recent.length : 0;
    const longestStreak = computeStreak(attempts).longest;

    const me =
      settings.joinLeaderboard && settings.displayName && attempts.length > 0
        ? { displayName: settings.displayName, compositeScore, attempts: attempts.length, avgScore, longestStreak }
        : undefined;

    fetchLeaderboard(me).then(setEntries);
  }, []);

  if (!entries) return <p className="text-gray-500">Loading…</p>;

  const userOnBoard = entries.some((e) => e.isCurrentUser);

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold text-gray-900">Leaderboard</h1>
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          Top {entries.length} · Composite
        </span>
      </div>

      <p className="text-sm text-gray-600">
        Composite score is the sum of your last 50 attempts (distinction + insight + connectivity). It rewards consistency over volume.
      </p>

      {!userOnBoard && (
        <div className="rounded-md border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You're not on the board yet. Pick a display name and turn on{" "}
          <Link href="/settings" className="font-medium underline">Join the leaderboard</Link>{" "}
          in settings to appear here.
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="grid grid-cols-[44px_1fr_auto] gap-3 border-b border-gray-100 px-4 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">#</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Player</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Composite</span>
        </div>
        <ul className="divide-y divide-gray-100">
          {entries.map((e) => (
            <li
              key={`${e.rank}-${e.displayName}`}
              className={`grid grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-3 ${
                e.isCurrentUser ? "bg-blue-50" : ""
              }`}
            >
              <span className="text-sm font-semibold text-gray-500">
                {e.rank <= 3 ? ["🥇", "🥈", "🥉"][e.rank - 1] : e.rank}
              </span>
              <span className={`text-sm font-medium ${e.isCurrentUser ? "text-blue-700" : "text-gray-800"}`}>
                {e.displayName}
                {e.isCurrentUser && (
                  <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">you</span>
                )}
              </span>
              <div className="flex items-center gap-3 text-right">
                <span className={`font-mono text-base font-bold ${e.isCurrentUser ? "text-blue-700" : "text-gray-900"}`}>
                  {e.compositeScore}
                </span>
                <span className="hidden text-xs text-gray-400 sm:inline">
                  avg {e.avgScore.toFixed(1)} · {e.longestStreak}d · {e.attempts}×
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-gray-400">
        Other entries are placeholder data for now. When the backend is wired up, the board will show real players in real time.
      </p>
    </div>
  );
}
