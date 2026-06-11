"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEFAULTS, loadSettings, saveSettings, type Settings } from "@/lib/settings";
import { availableTopics } from "@/lib/quotes";
import { clearAttempts } from "@/lib/storage";

const LEVEL_LABELS: Record<1 | 2 | 3, string> = {
  1: "Literal",
  2: "Metaphorical",
  3: "Abstract",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const topics = ["any", ...availableTopics()];

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSettings(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  }

  function reset() {
    setSettings(DEFAULTS);
    saveSettings(DEFAULTS);
  }

  function wipeAttempts() {
    if (confirm("Delete every saved attempt on this device? This can't be undone.")) {
      clearAttempts();
      alert("Cleared.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-gray-900">Settings</h1>
        <span className={`text-sm font-medium transition-colors ${saved ? "text-green-600" : "text-gray-400"}`}>
          {saved ? "Saved" : ""}
        </span>
      </div>

      <Card title="Default difficulty">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((l) => (
            <button
              key={l}
              onClick={() => update("defaultLevel", l)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                settings.defaultLevel === l
                  ? "bg-gray-900 text-white"
                  : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {LEVEL_LABELS[l]}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Default behavior">
        <Toggle
          label='Show a "back up this claim" thesis with each quote'
          checked={settings.showThesisByDefault}
          onChange={(v) => update("showThesisByDefault", v)}
        />
        <Toggle
          label="Highlight commentary by default"
          checked={settings.highlightByDefault}
          onChange={(v) => update("highlightByDefault", v)}
        />
      </Card>

      <Card title="Topic filter">
        <p className="text-sm text-gray-600">
          Only show quotes that touch this theme. Pick "any" to use the full pool.
        </p>
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => update("topicFilter", t === "any" ? null : t)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                (settings.topicFilter ?? "any") === t
                  ? "bg-gray-900 text-white"
                  : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Leaderboard">
        <p className="text-sm text-gray-600">
          Show up on the public leaderboard. Pick a name (real or anonymous) and your scores will appear there after each attempt.
        </p>
        <Toggle
          label="Join the leaderboard"
          checked={settings.joinLeaderboard}
          onChange={(v) => update("joinLeaderboard", v)}
        />
        <input
          type="text"
          value={settings.displayName}
          onChange={(e) => update("displayName", e.target.value.slice(0, 32))}
          placeholder="Display name (e.g. anon-fox-42)"
          disabled={!settings.joinLeaderboard}
          maxLength={32}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400 disabled:opacity-50"
        />
      </Card>

      <Card title="Reset">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Reset settings
          </button>
          <button
            onClick={wipeAttempts}
            className="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete all attempts
          </button>
        </div>
      </Card>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-900">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="text-sm text-gray-700">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-gray-900" : "bg-gray-300"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-4" : "translate-x-1"
          }`}
        />
      </button>
    </label>
  );
}
