/**
 * Skeuomorphic design tokens — light brushed-aluminium control surface.
 *
 * Plain TS constants consumed as inline-style values (not custom CSS classes).
 * Shadow stacks are copy-adapted from the skeuomorphic-forge golden examples and
 * adapted dark->light: drop shadows stay pure black (C1) but at lower opacity
 * because the surface is light; recessed wells stay genuinely dark; bevel
 * highlights use a cool-steel tint, never pure white above 0.10 (C3).
 * Single light source at 135deg everywhere (C2).
 */

import type { CSSProperties } from "react";

/* ----------------------------------------------------------------------------
 * PALETTE — light cool-steel
 * ------------------------------------------------------------------------- */
export const palette = {
  // Page chassis (the faceplate everything is bolted to) — mid steel grey.
  chassisHi: "hsl(216 8% 78%)",
  chassisLo: "hsl(216 9% 70%)",
  // Raised sub-plate / card — lighter than chassis so it reads as raised.
  panelHi: "hsl(216 9% 88%)",
  panelMid: "hsl(216 8% 83%)",
  panelLo: "hsl(216 8% 79%)",
  // Recessed display well — genuinely dark (huge delta vs panel, C4).
  wellHi: "#171b20",
  wellLo: "#0b0d10",
  // Bevels & specular (cool tint, never pure clinical white above 0.10).
  bevelHi: "rgba(236,242,250,",
  bevelLo: "rgba(0,0,0,",
  // Text.
  ink: "#21262d", // primary on light metal
  inkDim: "#52596180", // secondary
  silk: "#5b626b", // engraved silkscreen label on metal
  glass: "#d6f7ff", // text on dark display
  glassDim: "rgba(214,247,255,0.55)",
  // Accents (user-approved 3): cyan = active/good, red = destructive/fail, amber = warn.
  cyan: "hsl(187 85% 52%)",
  cyanBright: "hsl(187 95% 64%)",
  cyanDeep: "hsl(190 80% 38%)",
  cyanGlow: "rgba(34,211,238,",
  red: "hsl(4 78% 54%)",
  redBright: "hsl(8 90% 64%)",
  redDeep: "hsl(2 70% 40%)",
  redGlow: "rgba(239,68,68,",
  amber: "hsl(38 92% 55%)",
  amberBright: "hsl(42 96% 66%)",
  amberGlow: "rgba(245,166,35,",
} as const;

/* ----------------------------------------------------------------------------
 * MATERIAL SURFACES
 * ------------------------------------------------------------------------- */

// Fine brushed hairline texture (anisotropic) layered over a curvature gradient.
const hairlines =
  "repeating-linear-gradient(90deg, rgba(255,255,255,0) 0px, rgba(255,255,255,0) 2px, rgba(255,255,255,0.035) 2.5px, rgba(0,0,0,0.018) 3.5px)";

export const chassisSurface =
  `${hairlines}, linear-gradient(180deg, ${palette.chassisHi} 0%, ${palette.chassisLo} 100%)`;

// Panel curvature: hard specular band at 47-53% is the brushed-metal signature.
export const panelSurface =
  `${hairlines}, linear-gradient(180deg, ${palette.panelHi} 0%, ${palette.panelMid} 47%, ${palette.panelLo} 53%, ${palette.panelMid} 100%)`;

export const wellSurface =
  `linear-gradient(160deg, ${palette.wellHi} 0%, ${palette.wellLo} 60%, #08090b 100%)`;

// Convex silver chrome (golden §7 chrome, lightened for a push-button cap).
export const chromeSurface =
  "linear-gradient(180deg, #f3f4f6 0%, #dadde1 44%, #c4c8cd 56%, #d4d7db 100%)";
export const chromeSurfaceCyan =
  "linear-gradient(180deg, #5cebff 0%, #1dc2dc 46%, #0fa6c0 56%, #14b6cf 100%)";
export const chromeSurfaceRed =
  "linear-gradient(180deg, #ff7a6b 0%, #e23b29 46%, #c12a1b 56%, #d33322 100%)";

/* ----------------------------------------------------------------------------
 * SHADOW STACKS
 * ------------------------------------------------------------------------- */

// Hero faceplate (raised brushed panel) — 11 layers (C6 hero >= 11).
export const panelShadow = [
  `inset 0 1px 0 ${palette.bevelHi}0.7)`, // top bevel highlight
  `inset 1px 0 0 ${palette.bevelHi}0.35)`, // left bevel catch
  `inset 0 -1px 0 ${palette.bevelLo}0.22)`, // bottom bevel shadow
  `inset -1px 0 0 ${palette.bevelLo}0.14)`, // right bevel shadow
  `0 1px 2px ${palette.bevelLo}0.12)`, // close drop
  `0 3px 6px ${palette.bevelLo}0.12)`, // mid drop
  `0 6px 12px ${palette.bevelLo}0.10)`, // far drop
  `0 11px 22px ${palette.bevelLo}0.10)`, // ambient 1
  `0 18px 34px ${palette.bevelLo}0.08)`, // ambient 2
  `0 28px 50px ${palette.bevelLo}0.07)`, // ambient floor
  `0 0 0 1px ${palette.bevelLo}0.18)`, // crisp rim line
].join(", ");

// Nested sub-plate (lighter relief, inside a panel) — 6 layers (standard).
export const subPlateShadow = [
  `inset 0 1px 0 ${palette.bevelHi}0.6)`,
  `inset 0 -1px 0 ${palette.bevelLo}0.18)`,
  `0 1px 2px ${palette.bevelLo}0.10)`,
  `0 2px 5px ${palette.bevelLo}0.10)`,
  `0 5px 12px ${palette.bevelLo}0.08)`,
  `0 0 0 1px ${palette.bevelLo}0.12)`,
].join(", ");

// Dark recessed display well — 11 layers (advanced) + cyan inner-rim color bleed.
export function wellShadow(accent: "cyan" | "amber" | "red" | "none" = "cyan"): string {
  const glow =
    accent === "amber"
      ? palette.amberGlow
      : accent === "red"
      ? palette.redGlow
      : palette.cyanGlow;
  const bleed =
    accent === "none"
      ? [`inset 0 -1px 0 ${palette.bevelHi}0.05)`]
      : [
          `inset 0 -1px 0 ${glow}0.12)`, // bottom catch picks up display colour
          `inset 0 0 26px ${glow}0.045)`, // ambient emission trapped in the well
          `inset 0 -3px 8px ${glow}0.03)`,
        ];
  return [
    `inset 0 4px 10px ${palette.bevelLo}0.92)`, // top attack — deep
    `inset 0 2px 4px ${palette.bevelLo}0.8)`, // mid attack
    `inset 0 1px 2px ${palette.bevelLo}0.6)`, // sharp contact
    `inset 3px 0 6px ${palette.bevelLo}0.5)`, // left wall
    `inset -3px 0 6px ${palette.bevelLo}0.5)`, // right wall
    `inset 0 0 14px ${palette.bevelLo}0.45)`, // ambient occlusion
    ...bleed,
    `0 1px 0 ${palette.bevelHi}0.55)`, // outer lip catch on bright surface
    `0 -1px 0 ${palette.bevelLo}0.2)`, // top lip shadow
  ].join(", ");
}

// Chrome push-button — rest / hover / active (golden §2, lightened to chrome).
export const btnRest = [
  `inset 0 1px 1px ${palette.bevelHi}0.95)`, // top convex highlight
  `inset 0 2px 4px ${palette.bevelHi}0.5)`, // upper inner sheen
  `inset 0 -2px 4px ${palette.bevelLo}0.2)`, // bottom inner shadow
  `0 1px 1px ${palette.bevelLo}0.16)`,
  `0 2px 4px ${palette.bevelLo}0.18)`,
  `0 4px 8px ${palette.bevelLo}0.12)`,
  `0 8px 16px ${palette.bevelLo}0.08)`,
].join(", ");

export const btnHover = [
  `inset 0 1px 1px ${palette.bevelHi}1)`,
  `inset 0 2px 5px ${palette.bevelHi}0.6)`,
  `inset 0 -2px 4px ${palette.bevelLo}0.18)`,
  `0 2px 3px ${palette.bevelLo}0.16)`,
  `0 4px 8px ${palette.bevelLo}0.18)`,
  `0 8px 16px ${palette.bevelLo}0.13)`,
  `0 13px 26px ${palette.bevelLo}0.09)`,
].join(", ");

export const btnActive = [
  `inset 0 2px 5px ${palette.bevelLo}0.32)`, // depressed into surface
  `inset 0 1px 2px ${palette.bevelLo}0.26)`,
  `inset 0 -1px 1px ${palette.bevelHi}0.5)`,
  `0 1px 1px ${palette.bevelLo}0.12)`,
].join(", ");

// Lit-accent button glow add-ons (active glow 0.10-0.40 range).
export function accentGlow(accent: "cyan" | "red", lit = true): string {
  const g = accent === "red" ? palette.redGlow : palette.cyanGlow;
  return lit ? `0 0 14px ${g}0.5), 0 0 28px ${g}0.28)` : `0 0 6px ${g}0.2)`;
}

// Machined screw head (golden §4) — 5 layers + radial sphere set in component.
export const screwShadow = [
  `inset 0 1px 2px ${palette.bevelLo}0.9)`,
  `inset 0 -0.5px 0 ${palette.bevelHi}0.5)`,
  `0 1px 1px ${palette.bevelLo}0.5)`,
  `0 2px 3px ${palette.bevelLo}0.3)`,
  `0 0 0 0.5px ${palette.bevelLo}0.4)`,
].join(", ");

/* ----------------------------------------------------------------------------
 * TYPOGRAPHY helpers
 * ------------------------------------------------------------------------- */

// Engraved silkscreen label cut into metal (highlight below, shadow above).
export const engraved: CSSProperties = {
  fontFamily: "var(--font-mono), ui-monospace, monospace",
  fontWeight: 600,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: palette.silk,
  textShadow: `0 1px 0 ${palette.bevelHi}0.7), 0 -1px 1px ${palette.bevelLo}0.25)`,
};

// Phosphor / backlit readout glow (cyan default).
export function phosphor(color = palette.cyanBright): CSSProperties {
  return {
    fontFamily: "var(--font-display), ui-sans-serif, sans-serif",
    fontWeight: 700,
    letterSpacing: "0.06em",
    color,
    textShadow: `0 0 4px currentColor, 0 0 10px ${palette.cyanGlow}0.5)`,
  };
}
