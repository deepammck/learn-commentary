"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import {
  btnRest,
  btnHover,
  btnActive,
  accentGlow,
  chromeSurface,
  palette,
} from "@/lib/skeuo";
import { LED } from "./LED";

/**
 * Oval metal selector with an indicator LED — the reference panel's top row.
 * Active = depressed cap + lit LED + faint accent wash. Inactive = raised chrome.
 */
export function SelectorButton({
  children,
  active,
  onClick,
  color = "cyan",
  size = "md",
  style,
}: {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
  color?: "cyan" | "amber" | "red";
  size?: "sm" | "md";
  style?: CSSProperties;
}) {
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);

  const accentHex =
    color === "amber" ? palette.amber : color === "red" ? palette.red : palette.cyan;

  const shadow = active
    ? `${btnActive}, ${accentGlow(color === "amber" ? "cyan" : (color as "cyan" | "red"), false)}`
    : press
    ? btnActive
    : hover
    ? btnHover
    : btnRest;

  const surface = active
    ? `linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0) 40%), ${chromeSurface}`
    : chromeSurface;

  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setPress(false);
      }}
      onMouseDown={() => setPress(true)}
      onMouseUp={() => setPress(false)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        border: "none",
        cursor: "pointer",
        borderRadius: 999,
        padding: size === "sm" ? "7px 14px 7px 12px" : "10px 18px 10px 14px",
        minHeight: size === "sm" ? 36 : 44,
        background: surface,
        boxShadow: shadow,
        transform: !active && press ? "translateY(1px)" : !active && hover ? "translateY(-1px)" : "none",
        transition: "transform 0.12s ease, box-shadow 0.12s ease",
        fontFamily: "var(--font-mono), ui-monospace, monospace",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 600,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color: active ? palette.ink : palette.silk,
        textShadow: "0 1px 0 rgba(255,255,255,0.65)",
        ...style,
      }}
    >
      <LED color={color} lit={active} size={9} />
      <span style={active ? { textShadow: `0 0 5px ${accentHex}55, 0 1px 0 rgba(255,255,255,0.6)` } : undefined}>
        {children}
      </span>
    </button>
  );
}
