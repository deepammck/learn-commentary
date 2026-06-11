import { wellShadow, wellSurface, palette } from "@/lib/skeuo";
import { LED } from "./LED";

type Tone = "good" | "warn" | "bad" | "info";

const MAP: Record<Tone, { color: "cyan" | "amber" | "red"; lit: boolean; text: string }> = {
  good: { color: "cyan", lit: true, text: palette.cyanBright },
  warn: { color: "amber", lit: true, text: palette.amberBright },
  bad: { color: "red", lit: true, text: palette.redBright },
  info: { color: "cyan", lit: false, text: palette.glassDim },
};

/**
 * Backlit status nameplate: a small dark readout window with an LED lamp and
 * an engraved-style label. Replaces the old flat `Chip`.
 */
export function IndicatorBadge({ label, tone }: { label: string; tone: Tone }) {
  const m = MAP[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 12px 6px 10px",
        borderRadius: 8,
        background: wellSurface,
        boxShadow: wellShadow(m.lit ? m.color : "none"),
      }}
    >
      <LED color={m.color} lit={m.lit} size={9} />
      <span
        style={{
          fontFamily: "var(--font-mono), ui-monospace, monospace",
          fontSize: 11.5,
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: m.text,
          textShadow: m.lit ? `0 0 6px ${MAP[tone].text}` : "none",
        }}
      >
        {label}
      </span>
    </span>
  );
}
