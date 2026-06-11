export type LeaderboardEntry = {
  rank: number;
  displayName: string;
  compositeScore: number;
  attempts: number;
  avgScore: number;
  longestStreak: number;
  lastActive: number;
  isCurrentUser?: boolean;
};

export type SubmitPayload = {
  displayName: string;
  compositeScore: number;
  attempts: number;
  avgScore: number;
  longestStreak: number;
};

// ============================================================
// SWAP-IN POINT
// ------------------------------------------------------------
// Currently returns mock data and accepts submissions silently.
// To wire up a real backend (Supabase, Postgres, etc.):
//   1. Replace MOCK_DATA reads in fetchLeaderboard with a fetch
//      to your /api/leaderboard endpoint.
//   2. Replace the body of submitScore with a POST to your
//      /api/leaderboard/submit endpoint.
// The UI consumes only the two exported functions below — no
// other code changes needed.
// ============================================================

const MOCK_DATA: Omit<LeaderboardEntry, "rank">[] = [
  { displayName: "Maya R.", compositeScore: 412, attempts: 84, avgScore: 4.9, longestStreak: 11, lastActive: Date.now() - 1000 * 60 * 60 * 2 },
  { displayName: "anon-fox-37", compositeScore: 388, attempts: 76, avgScore: 5.1, longestStreak: 14, lastActive: Date.now() - 1000 * 60 * 60 * 5 },
  { displayName: "Lior K.", compositeScore: 361, attempts: 80, avgScore: 4.5, longestStreak: 9, lastActive: Date.now() - 1000 * 60 * 60 * 22 },
  { displayName: "Devon", compositeScore: 340, attempts: 62, avgScore: 5.5, longestStreak: 7, lastActive: Date.now() - 1000 * 60 * 60 * 8 },
  { displayName: "anon-otter-12", compositeScore: 312, attempts: 71, avgScore: 4.4, longestStreak: 6, lastActive: Date.now() - 1000 * 60 * 60 * 36 },
  { displayName: "Priya S.", compositeScore: 289, attempts: 55, avgScore: 5.2, longestStreak: 5, lastActive: Date.now() - 1000 * 60 * 60 * 12 },
  { displayName: "jules", compositeScore: 270, attempts: 60, avgScore: 4.5, longestStreak: 4, lastActive: Date.now() - 1000 * 60 * 60 * 4 },
  { displayName: "anon-crow-88", compositeScore: 244, attempts: 49, avgScore: 5.0, longestStreak: 8, lastActive: Date.now() - 1000 * 60 * 60 * 50 },
  { displayName: "Sam W.", compositeScore: 221, attempts: 46, avgScore: 4.8, longestStreak: 3, lastActive: Date.now() - 1000 * 60 * 60 * 1 },
  { displayName: "anon-bee-04", compositeScore: 198, attempts: 41, avgScore: 4.8, longestStreak: 4, lastActive: Date.now() - 1000 * 60 * 60 * 18 },
];

export async function fetchLeaderboard(
  currentUser?: Pick<LeaderboardEntry, "displayName" | "compositeScore" | "attempts" | "avgScore" | "longestStreak">
): Promise<LeaderboardEntry[]> {
  const merged: Omit<LeaderboardEntry, "rank">[] = [...MOCK_DATA];
  if (currentUser && currentUser.attempts > 0) {
    merged.push({ ...currentUser, lastActive: Date.now() });
  }
  return merged
    .sort((a, b) => b.compositeScore - a.compositeScore)
    .map((e, i) => ({
      ...e,
      rank: i + 1,
      isCurrentUser: !!currentUser && e.displayName === currentUser.displayName,
    }));
}

export async function submitScore(_payload: SubmitPayload): Promise<{ ok: true }> {
  // TODO(backend): POST _payload to /api/leaderboard/submit
  // For now this is a no-op so the UI can be wired and tested.
  return { ok: true };
}
