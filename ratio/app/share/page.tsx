"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ScoreResult } from "@/lib/scorer";

type Shared = {
  q: string;
  a: string;
  s: string;
  c: string;
  r: ScoreResult;
};

function Badge({ children, tone }: { children: React.ReactNode; tone: "good" | "bad" | "warn" | "info" }) {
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

export default function SharePage() {
  const [data, setData] = useState<Shared | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const encoded = url.searchParams.get("d");
    if (!encoded) {
      setError("No shared attempt in this link.");
      return;
    }
    try {
      const json = decodeURIComponent(escape(atob(encoded)));
      setData(JSON.parse(json) as Shared);
    } catch {
      setError("Could not read this shared link.");
    }
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Someone shared this attempt with you</p>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <blockquote className="font-serif text-2xl leading-relaxed text-gray-900">{data.q}</blockquote>
        <footer className="mt-4 text-sm text-gray-500">
          — {data.a}
          {data.s && <span className="opacity-70">, {data.s}</span>}
        </footer>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Commentary</p>
        <p className="text-base leading-relaxed text-gray-900">{data.c}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone={data.r.distinction.pass ? "good" : "bad"}>
            {data.r.distinction.pass ? "Distinction ✓" : "Distinction ✗"}
          </Badge>
          <Badge tone={data.r.insight_level === 2 ? "good" : "warn"}>
            Insight L{data.r.insight_level}
          </Badge>
          <Badge tone={data.r.connectivity.score >= 2 ? "good" : data.r.connectivity.score === 1 ? "warn" : "bad"}>
            Connectivity {data.r.connectivity.score}/3
          </Badge>
        </div>

        <p className="mt-4 text-sm text-gray-700">{data.r.overall_feedback}</p>
      </div>

      <Link
        href="/"
        className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Try Ratio yourself
      </Link>
    </div>
  );
}
