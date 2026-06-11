const KEY = "ratio:settings:v1";

export type Settings = {
  defaultLevel: 1 | 2 | 3;
  showThesisByDefault: boolean;
  highlightByDefault: boolean;
  topicFilter: string | null;
  joinLeaderboard: boolean;
  displayName: string;
};

export const DEFAULTS: Settings = {
  defaultLevel: 2,
  showThesisByDefault: true,
  highlightByDefault: false,
  topicFilter: null,
  joinLeaderboard: false,
  displayName: "",
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadSettings(): Settings {
  if (!isBrowser()) return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) } as Settings;
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(s: Settings): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEY, JSON.stringify(s));
}
