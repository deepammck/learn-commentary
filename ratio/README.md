# Ratio: Commentary Drill

A Jane Schaffer-style writing coach. You see a quote, write 1 or 2 sentences of commentary,
and an AI grades you on three things: **Distinction**, **Insight Level**, and **Connectivity**.

## Pages

- `/` — Drill loop (quote → write → score)
- `/guide` — How to write commentary
- `/review` — Detailed stats: streak, heatmap, sparkline, per-level and per-topic stats, best/worst attempts, exports
- `/leaderboard` — Top players by composite score (mock data; see "Wiring a real backend" below)
- `/settings` — Defaults, topic filter, leaderboard opt-in, reset
- `/share?d=...` — Public view of a single shared attempt

## Run locally

1. Get a **free** Groq API key at https://console.groq.com/keys.
2. Then:

```bash
npm install
cp .env.local.example .env.local   # paste your GROQ_API_KEY
npm run dev
```

Open http://localhost:3000.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- Groq Llama 3.3 70B via `groq-sdk` (JSON mode for structured scoring). Free tier, ~1s responses.
- localStorage for user progress (no DB required for MVP).

## Deploy to Vercel

Vercel is the easiest host for a Next.js app. Free tier handles this scale.

**One-time setup:**

```bash
# from this ratio/ directory
git init
git add -A
git commit -m "Ratio MVP"

# Create an empty repo on https://github.com/new (don't add README/license)
# Then:
git remote add origin https://github.com/YOUR_USERNAME/ratio.git
git branch -M main
git push -u origin main
```

**Deploy:**

1. Go to https://vercel.com/new and sign in with GitHub.
2. Click **Import** on your `ratio` repo.
3. Framework should auto-detect as **Next.js**. Leave all build settings on defaults.
4. Click **Environment Variables** and add:
   - Key: `GROQ_API_KEY`
   - Value: your Groq key
   - Apply to: Production, Preview, Development (all three)
5. Click **Deploy**.

In about 60 seconds you'll get a live URL like `ratio-xyz.vercel.app`.

**Every future push to `main` redeploys automatically.** Branches get preview URLs.

## Wiring a real backend (leaderboard)

The leaderboard currently shows mock data. To make it real:

1. Pick a backend (Supabase is recommended for speed: free tier, postgres + REST out of the box).
2. Create a table:
   ```sql
   create table leaderboard (
     display_name text primary key,
     composite_score integer not null,
     attempts integer not null,
     avg_score numeric not null,
     longest_streak integer not null,
     updated_at timestamptz default now()
   );
   ```
3. In `lib/leaderboard.ts`, replace the two stub functions:
   - `fetchLeaderboard()` → fetch from `/api/leaderboard` (a new GET route you'll add)
   - `submitScore(payload)` → POST to `/api/leaderboard/submit`
4. Add new API routes under `app/api/leaderboard/` that talk to your DB.

All UI consumes only those two functions, so no other code needs to change.

## Demo flow (for showing people)

1. Pick a difficulty (Literal, Metaphorical, or Abstract).
2. Read the quote, write 1-2 sentences of commentary, hit **Score**.
3. Read the chip scores, the cited issues from your phrasing, the model exemplar, and the next-time advice.
4. Try **Reveal the author's move** on a quote you don't know well.
5. Try **Original quote** to see AI-generated practice material.
6. Visit `/review` after 5+ attempts to see the full insights dashboard.
