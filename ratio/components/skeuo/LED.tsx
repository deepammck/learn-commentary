import type { CSSProperties } from "react";
import { palette } from "@/lib/skeuo";

type LedColor = "cyan" | "amber" | "red";

const HUES: Record<LedColor, { lit: string; bright: string; glow: string }> = {
  cyan: { lit: palette.cyan, bright: palette.cyanBright, glow: palette.cyanGlow },
  amber: { lit: palette.amber, bright: palette.amberBright, glow: palette.amberGlow },
  red: { lit: palette.red, bright: palette.redBright, glow: palette.redGlow },
};

/**
 * Indicator lamp seated in a recessed hole. `lit` raises a glowing dome;
 * unlit reads as a dark recessed bead.
 */
export function LED({
  color = "cyan",
  lit = false,
  size = 10,
  style,
}: {
  color?: LedColor;
  lit?: boolean;
  size?: number;
  style?: CSSProperties;
}) {
  const c = HUES[color];
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        // Recessed hole in the metal.
        background: lit
          ? `radial-gradient(circle at 38% 32%, ${c.bright} 0%, ${c.lit} 45%, ${palette.wellLo} 110%)`
          : `radial-gradient(circle at 50% 40%, #2a2f35 0%, #14171b 70%, #0a0c0e 100%)`,
        boxShadow: lit
          ? `inset 0 0 1px ${c.bright}, inset 0 -1px 2px rgba(0,0,0,0.6), 0 0 ${size * 0.7}px ${c.glow}0.7), 0 0 ${size * 1.6}px ${c.glow}0.4)`
          : `inset 0 1px 2px rgba(0,0,0,0.9), inset 0 -0.5px 0 rgba(255,255,255,0.08), 0 0.5px 0 rgba(255,255,255,0.4)`,
        ...style,
      }}
    />
  );
}
