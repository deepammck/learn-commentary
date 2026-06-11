import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Georgia", "ui-serif", "serif"],
        display: ["var(--font-display)", "ui-sans-serif", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        // legacy semantic tokens (kept for any leftover references)
        cd: "#2563eb",
        cm: "#16a34a",
        ts: "#dc2626",
        // skeuomorphic control-surface accents
        "cyan-led": "hsl(187 85% 52%)",
        "amber-led": "hsl(38 92% 55%)",
        "red-led": "hsl(4 78% 54%)",
        ink: "#21262d",
        panel: "hsl(216 8% 83%)",
        well: "#0b0d10",
      },
    },
  },
  plugins: [],
};
export default config;
