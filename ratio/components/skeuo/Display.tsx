import type { CSSProperties, ReactNode } from "react";
import { wellShadow, wellSurface, palette } from "@/lib/skeuo";

/**
 * Dark recessed display window sunk into the metal — deep inset stack with an
 * inner accent rim-light / colour bleed (the well picks up its display colour).
 * Used for the quote readout, the commentary entry well, and CRT-style charts.
 */
export function Display({
  children,
  accent = "cyan",
  radius = 12,
  style,
  className,
}: {
  children: ReactNode;
  accent?: "cyan" | "amber" | "red" | "none";
  radius?: number;
  style?: CSSProperties;
  className?: string;
}) {
  const rim =
    accent === "amber"
      ? palette.amberGlow
      : accent === "red"
      ? palette.redGlow
      : palette.cyanGlow;
  return (
    <div
      className={className}
      style={{
        position: "relative",
        borderRadius: radius,
        background: wellSurface,
        boxShadow: wellShadow(accent),
        padding: 24,
        color: palette.glass,
        ...style,
      }}
    >
      {/* Clean 1px inner rim — top brighter than bottom (no bloom). */}
      {accent !== "none" && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: radius,
            border: `1px solid ${rim}0.1)`,
            borderTopColor: `${rim}0.18)`,
            pointerEvents: "none",
          }}
        />
      )}
      {children}
    </div>
  );
}
