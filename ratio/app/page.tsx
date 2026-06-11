"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { pickRandom, type Quote } from "@/lib/quotes";
import { saveAttempt, attemptScore, loadAttempts, computeStreak } from "@/lib/storage";
import type { ScoreResult } from "@/lib/scorer";
import { loadSettings, DEFAULTS } from "@/lib/settings";
import type { Reveal } from "@/lib/reveal";
import { submitScore } from "@/lib/leaderboard";

const LEVEL_LABELS: Record<1 | 2 | 3, string> = {
  1: "Literal",
  2: "Metaphorical",
  3: "Abstract",
};

function Badge({ children, tone }: { children: ReactNode; tone: "good" | "bad" | "warn" | "info" }) {
  const styles = {
    good: "bg-green-100 text-green-800",
    bad: "bg-red-100 text-red-800",
    warn: "bg-yellow-100 text-yellow-800",
    info: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[tone]}`}>
      {children}
    </span>
  );
}

function Btn({
  children,
  onClick,
  disabled,
  variant = "default",
  size = "md",
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "default" | "primary" | "danger";
  size?: "sm" | "md";
  title?: string;
}) {
  const base = "inline-flex items-center rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-2.5 py-1 text-sm", md: "px-3.5 py-2 text-sm" };
  const variants = {
    default: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    primary: "bg-gray-900 text-white hover:bg-gray-700",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]}`} onClick={onClick} disabled={disabled} title={title}>
      {children}
    </button>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-gray-200 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{children}</p>;
}

export default function DrillPage() {
  const [level, setLevel] = useState<1 | 2 | 3>(2);
  const [topicFilter, setTopicFilter] = useState<string | null>(null);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [commentary, setCommentary] = useState("");
  const [highlight, setHighlight] = useState(false);
  const [showThesis, setShowThesis] = useState(true);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [previousResult, setPreviousResult] = useState<ScoreResult | null>(null);
  const [previousCommentary, setPreviousCommentary] = useState<string>("");
  const [revealData, setRevealData] = useState<Reveal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [intent, setIntent] = useState("");
  const [followupReply, setFollowupReply] = useState("");
  const [coachReply, setCoachReply] = useState<string | null>(null);
  const [followupLoading, setFollowupLoading] = useState(false);

  useEffect(() => {
    const s = loadSettings();
    setLevel(s.defaultLevel);
    setShowThesis(s.showThesisByDefault);
    setHighlight(s.highlightByDefault);
    setTopicFilter(s.topicFilter);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setQuote(pickRandom(level, seenIds, topicFilter));
    setCommentary("");
    setResult(null);
    setPreviousResult(null);
    setRevealData(null);
    setError(null);
    setShareUrl(null);
    setIntent("");
    setCoachReply(null);
    setFollowupReply("");
  }, [level, topicFilter, hydrated]);

  const charsLeft = useMemo(() => 280 - commentary.length, [commentary]);

  function nextQuote() {
    const nextSeen = quote ? [...seenIds, quote.id] : seenIds;
    setSeenIds(nextSeen);
    setQuote(pickRandom(level, nextSeen, topicFilter));
    setCommentary("");
    setResult(null);
    setPreviousResult(null);
    setRevealData(null);
    setError(null);
    setShareUrl(null);
    setIntent("");
    setCoachReply(null);
    setFollowupReply("");
  }

  async function generateOriginal() {
    setGenerating(true);
    setError(null);
    setResult(null);
    setPreviousResult(null);
    setRevealData(null);
    setShareUrl(null);
    try {
      const res = await fetch("/api/generate-quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ level }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not generate a quote");
      setQuote(data as Quote);
      setCommentary("");
    } catch (e: any) {
      setError(e?.message ?? "Could not generate a quote");
    } finally {
      setGenerating(false);
    }
  }

  async function doReveal() {
    if (!quote) return;
    setRevealing(true);
    setError(null);
    try {
      const res = await fetch("/api/reveal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quote: quote.text, author: quote.author, source: quote.source }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not reveal");
      setRevealData(data as Reveal);
    } catch (e: any) {
      setError(e?.message ?? "Could not reveal");
    } finally {
      setRevealing(false);
    }
  }

  async function submit() {
    if (!quote || commentary.trim().length < 5) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          quote: quote.text,
          commentary,
          thesis: showThesis ? quote.thesis : undefined,
          intent: intent.trim() ? intent.trim() : undefined,
          quoteId: quote.id,
          interpretive: quote.interpretive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Scoring failed");
      const scored = data as ScoreResult;
      setResult(scored);
      saveAttempt({ quoteId: quote.id, commentary, result: scored, at: Date.now() });

      const s = loadSettings();
      if (s.joinLeaderboard && s.displayName) {
        const attempts = loadAttempts();
        const recent = attempts.slice(-50);
        const compositeScore = recent.reduce((sum, a) => sum + attemptScore(a), 0);
        const avgScore = recent.length ? compositeScore / recent.length : 0;
        submitScore({
          displayName: s.displayName,
          compositeScore,
          attempts: attempts.length,
          avgScore,
          longestStreak: computeStreak(attempts).longest,
        }).catch(() => {});
      }
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function tryAgain() {
    if (!result) return;
    setPreviousResult(result);
    setPreviousCommentary(commentary);
    setResult(null);
    setCommentary("");
    setShareUrl(null);
    setIntent("");
    setCoachReply(null);
    setFollowupReply("");
  }

  async function submitFollowup() {
    if (!quote || !result || followupReply.trim().length < 3) return;
    setFollowupLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/score/followup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          quote: quote.text,
          commentary,
          intent: intent.trim() ? intent.trim() : undefined,
          priorResult: result,
          studentReply: followupReply,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Follow-up failed");
      setCoachReply(data.coach_reply ?? "");
    } catch (e: any) {
      setError(e?.message ?? "Could not get a follow-up reply");
    } finally {
      setFollowupLoading(false);
    }
  }

  function makeShareLink() {
    if (!quote || !result) return;
    try {
      const payload = { q: quote.text, a: quote.author, s: quote.source, c: commentary, r: result };
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      const url = `${window.location.origin}/share?d=${encoded}`;
      navigator.clipboard.writeText(url).catch(() => {});
      setShareUrl(url);
    } catch {
      setError("Could not make a share link");
    }
  }

  if (!hydrated) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Difficulty</span>
            {([1, 2, 3] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                  level === l
                    ? "bg-gray-900 text-white"
                    : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {LEVEL_LABELS[l]}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2">
            <span className="text-sm text-gray-700">Back up a claim</span>
            <button
              role="switch"
              aria-checked={showThesis}
              onClick={() => setShowThesis((v) => !v)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                showThesis ? "bg-gray-900" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  showThesis ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </button>
          </label>
        </div>
      </Card>

      {topicFilter && (
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className="font-medium">Topic filter:</span>
          <Badge tone="info">{topicFilter}</Badge>
          <Btn size="sm" onClick={() => setTopicFilter(null)}>Clear</Btn>
        </div>
      )}

      {/* Quote */}
      {quote && (
        <Card>
          {showThesis && quote.thesis && (
            <div className="mb-5 rounded-md border-l-4 border-amber-400 bg-amber-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Back this up</p>
              <p className="mt-1 text-sm leading-relaxed text-amber-900">{quote.thesis}</p>
            </div>
          )}
          <blockquote className="font-serif text-2xl leading-relaxed text-gray-900">
            {quote.text}
          </blockquote>
          <div className="mt-4 flex items-center justify-between gap-4">
            <footer className="text-sm text-gray-500">
              — {quote.author}
              {quote.source && <span className="opacity-70">, {quote.source}</span>}
            </footer>
            {quote.author !== "Original" && (
              <Btn size="sm" onClick={doReveal} disabled={revealing || !!revealData}>
                {revealing ? "Revealing…" : revealData ? "Revealed" : "Reveal author's move"}
              </Btn>
            )}
          </div>
          {quote.topics && quote.topics.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {quote.topics.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopicFilter(t)}
                  className="rounded-full border border-gray-200 px-2.5 py-0.5 text-xs text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {revealData && (
        <Card>
          <div className="space-y-3">
            <div>
              <SectionLabel>Context</SectionLabel>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{revealData.context}</p>
            </div>
            <div>
              <SectionLabel>The author's move</SectionLabel>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{revealData.authors_move}</p>
            </div>
            <div>
              <SectionLabel>What to notice</SectionLabel>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                {revealData.what_to_notice.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Commentary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="cm" className="text-sm font-medium text-gray-700">
            Your commentary (1 or 2 sentences)
          </label>
          <button
            onClick={() => setHighlight((h) => !h)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              highlight ? "bg-gray-900 text-white" : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {highlight ? "Highlighting on" : "Mark as commentary"}
          </button>
        </div>

        {previousResult && (
          <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-600">
            <span className="font-medium text-gray-800">Previous try:</span> "{previousCommentary}"
            <span className="ml-2 text-gray-500">
              (score {attemptScore({ commentary: previousCommentary, result: previousResult, quoteId: quote?.id ?? "", at: 0 })}/7)
            </span>
          </div>
        )}

        <div className={`rounded-lg border ${highlight ? "border-blue-400 ring-1 ring-blue-400" : "border-gray-300"} bg-white`}>
          <textarea
            id="cm"
            value={commentary}
            onChange={(e) => setCommentary(e.target.value.slice(0, 280))}
            rows={3}
            placeholder={
              showThesis && quote?.thesis
                ? "Show how the quote backs up the claim above. Point to specific words."
                : "Why does this quote matter? What is the author really saying?"
            }
            disabled={loading}
            className="w-full resize-none rounded-lg bg-transparent px-4 py-3 text-base leading-relaxed text-gray-900 placeholder-gray-400 focus:outline-none"
          />
        </div>

        <details className="text-sm text-gray-500">
          <summary className="cursor-pointer select-none hover:text-gray-700">
            Optional: tell the coach what you were trying to argue
          </summary>
          <div className="mt-2 rounded-lg border border-gray-300 bg-white">
            <textarea
              value={intent}
              onChange={(e) => setIntent(e.target.value.slice(0, 240))}
              rows={2}
              placeholder='e.g. "I think the quote is actually pessimistic, not consoling."'
              disabled={loading}
              className="w-full resize-none rounded-lg bg-transparent px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            The coach will respond to this intent specifically, instead of guessing your point from phrasing.
          </p>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={`text-sm font-medium ${charsLeft < 0 ? "text-red-600" : "text-gray-500"}`}>
            {charsLeft} chars left
          </span>
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" onClick={generateOriginal} disabled={loading || generating} title="Get a fresh, AI-written quote at this difficulty">
              {generating ? "Generating…" : "Original quote"}
            </Btn>
            <Btn size="sm" onClick={nextQuote} disabled={loading || generating}>Skip</Btn>
            <Btn variant="primary" onClick={submit} disabled={loading || generating || commentary.trim().length < 5}>
              {loading ? "Scoring…" : "Score"}
            </Btn>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Result */}
      {result && (
        <Card>
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge tone={result.distinction.pass ? "good" : "bad"}>
                {result.distinction.pass ? "Distinction ✓" : "Distinction ✗"}
              </Badge>
              <Badge tone={result.insight_level === 2 ? "good" : "warn"}>
                Insight L{result.insight_level}
              </Badge>
              <Badge tone={result.connectivity.score >= 2 ? "good" : result.connectivity.score === 1 ? "warn" : "bad"}>
                Connectivity {result.connectivity.score}/3
              </Badge>
              {previousResult && (
                <Badge tone="info">
                  Δ {attemptScore({ commentary, result, quoteId: quote?.id ?? "", at: 0 }) - attemptScore({ commentary: previousCommentary, result: previousResult, quoteId: quote?.id ?? "", at: 0 })} vs last
                </Badge>
              )}
            </div>

            <p className="text-base font-medium leading-relaxed text-gray-900">{result.overall_feedback}</p>

            <div className="space-y-1.5 text-sm text-gray-700">
              <p><span className="font-semibold">Distinction:</span> {result.distinction.note}</p>
              <p><span className="font-semibold">Connectivity:</span> {result.connectivity.note}</p>
              {result.pitfall_tags.length > 0 && (
                <p><span className="font-semibold">Pitfalls:</span> {result.pitfall_tags.join(", ")}</p>
              )}
            </div>

            {result.mode === "push" ? (
              result.next_move && (
                <FeedbackBlock title="Push the move one further" accent="blue">
                  <p className="font-serif text-base leading-relaxed text-gray-900">{result.next_move}</p>
                  <p className="mt-2 text-xs text-gray-500">You already did real analysis. No exemplar — extend your own move.</p>
                </FeedbackBlock>
              )
            ) : (
              <>
                {result.cited_issues && result.cited_issues.length > 0 && (
                  <FeedbackBlock title="What didn't work" accent="red">
                    <ul className="space-y-3">
                      {result.cited_issues.map((issue, i) => (
                        <li key={i} className="space-y-1">
                          <blockquote className="rounded-md border-l-4 border-red-300 bg-red-50 px-3 py-2 font-serif text-sm italic text-red-800">
                            "{issue.student_phrase}"
                          </blockquote>
                          <p className="text-sm text-gray-700">{issue.problem}</p>
                        </li>
                      ))}
                    </ul>
                  </FeedbackBlock>
                )}
                {result.exemplar && (
                  <FeedbackBlock title="Strong commentary looks like this" accent="blue">
                    <p className="font-serif text-base leading-relaxed text-gray-900">{result.exemplar}</p>
                  </FeedbackBlock>
                )}
                {result.next_time && (
                  <FeedbackBlock title="Try this next time" accent="blue">
                    <p className="text-sm leading-relaxed text-gray-700">{result.next_time}</p>
                  </FeedbackBlock>
                )}
              </>
            )}

            {(result.reasoning || result.self_check) && (
              <details>
                <summary className="cursor-pointer text-sm font-medium text-gray-500 hover:text-gray-700">
                  How this was graded
                </summary>
                <div className="mt-3 space-y-3 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                  {result.reasoning && (
                    <div className="space-y-2">
                      <p><span className="font-semibold">Your claim:</span> "{result.reasoning.student_claim}"</p>
                      <p>
                        <span className="font-semibold">Where you landed:</span>{" "}
                        <code className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-800">{result.reasoning.where_on_gradient}</code>{" "}
                        <span className="text-gray-500">(obvious = paraphrase; subtle = the move the quote rewards)</span>
                      </p>
                      <p><span className="font-semibold">Trap (if any):</span> {result.reasoning.trap_landed_in}</p>
                      <p>
                        <span className="font-semibold">Anchor word:</span>{" "}
                        <code className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-800">{result.reasoning.anchor_word}</code>
                      </p>
                      <p><span className="font-semibold">Evidence from the quote:</span> {result.reasoning.claim_supported_by_quote_evidence}</p>
                      {result.reasoning.intent_vs_landing && result.reasoning.intent_vs_landing !== "no intent given" && (
                        <p><span className="font-semibold">Intent vs. landing:</span> {result.reasoning.intent_vs_landing}</p>
                      )}
                      {result.interpretive_used && (
                        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs">
                          <p className="font-semibold text-blue-800">Baseline the coach used</p>
                          <p className="mt-1"><span className="font-medium">Obvious reading:</span> {result.interpretive_used.obvious_reading}</p>
                          <p><span className="font-medium">Subtle reading:</span> {result.interpretive_used.subtle_reading}</p>
                        </div>
                      )}
                    </div>
                  )}
                  {result.self_check && (
                    <div className="border-t border-gray-200 pt-3 text-xs text-gray-500">
                      <p className="font-semibold uppercase tracking-wide">Self-check</p>
                      <p className="mt-1"><span className="font-medium">Strongest counterargument:</span> {result.self_check.strongest_counterargument}</p>
                      <p>
                        <span className="font-medium">Adjusted?</span>{" "}
                        {result.self_check.counterargument_holds ? `Yes — ${result.self_check.adjustment}` : "No, original grade stands"}
                      </p>
                    </div>
                  )}
                </div>
              </details>
            )}

            {/* Push-back exchange */}
            <div className="rounded-md border border-gray-200 p-4">
              <p className="text-sm font-semibold text-gray-700">Push back — one exchange</p>
              {coachReply ? (
                <div className="mt-3 space-y-2">
                  <p className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm italic text-gray-500">
                    "{followupReply}"
                  </p>
                  <p className="text-sm leading-relaxed text-gray-700">{coachReply}</p>
                </div>
              ) : (
                <div className="mt-3">
                  <textarea
                    value={followupReply}
                    onChange={(e) => setFollowupReply(e.target.value.slice(0, 600))}
                    rows={2}
                    placeholder="What did you actually mean? Why do you think the grade missed it?"
                    disabled={followupLoading}
                    className="w-full resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-xs text-gray-400">One reply only. The coach concedes if you're right or pushes back specifically if not.</p>
                    <Btn size="sm" onClick={submitFollowup} disabled={followupLoading || followupReply.trim().length < 3}>
                      {followupLoading ? "Thinking…" : "Send"}
                    </Btn>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              <Btn onClick={tryAgain}>Try this quote again</Btn>
              <Btn onClick={makeShareLink}>{shareUrl ? "Link copied" : "Share this attempt"}</Btn>
              <Btn variant="primary" onClick={nextQuote}>Next quote</Btn>
            </div>
            {shareUrl && <p className="break-all text-xs text-gray-400">{shareUrl}</p>}
          </div>
        </Card>
      )}
    </div>
  );
}

function FeedbackBlock({ title, accent, children }: { title: string; accent: "blue" | "red"; children: ReactNode }) {
  const border = accent === "red" ? "border-red-200 bg-red-50" : "border-blue-200 bg-blue-50";
  const label = accent === "red" ? "text-red-700" : "text-blue-700";
  return (
    <div className={`rounded-md border p-4 ${border}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${label}`}>{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
