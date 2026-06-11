"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import {
  btnRest,
  btnHover,
  btnActive,
  accentGlow,
  chromeSurface,
  chromeSurfaceCyan,
  chromeSurfaceRed,
  palette,
} from "@/lib/skeuo";

type Variant = "chrome" | "primary" | "record";
type Size = "sm" | "md";

const SURFACE: Record<Variant, string> = {
  chrome: chromeSurface,
  primary: chromeSurfaceCyan,
  record: chromeSurfaceRed,
};

/**
 * Physical chrome push-button. Distinct rest/hover/active stacks (hover
 * brightens + lifts, active depresses). `primary` is a cyan-lit cap, `record`
 * is the red button. Renders an <a> when `href` is given, else a <button>.
 */
export function ChromeButton({
  children,
  variant = "chrome",
  size = "md",
  onClick,
  disabled,
  href,
  title,
  type = "button",
  style,
}: {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
  title?: string;
  type?: "button" | "submit";
  style?: CSSProperties;
}) {
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);

  const lit = variant !== "chrome";
  const accent = variant === "record" ? "red" : "cyan";
  const baseShadow = press ? btnActive : hover ? btnHover : btnRest;
  const shadow = lit
    ? `${baseShadow}, ${accentGlow(accent as "cyan" | "red", hover && !press)}`
    : baseShadow;

  const textColor =
    variant === "chrome"
      ? palette.ink
      : variant === "primary"
      ? "#04323a"
      : "#fff";

  const css: CSSProperties = {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    borderRadius: 999,
    padding: size === "sm" ? "8px 16px" : "11px 22px",
    minHeight: size === "sm" ? 36 : 44,
    fontSize: size === "sm" ? 13 : 14,
    fontWeight: 600,
    letterSpacing: "0.02em",
    color: textColor,
    background: SURFACE[variant],
    boxShadow: shadow,
    transform: press ? "translateY(1px)" : hover ? "translateY(-1px)" : "none",
    transition: "transform 0.12s ease, box-shadow 0.12s ease",
    textShadow:
      variant === "chrome"
        ? "0 1px 0 rgba(255,255,255,0.7)"
        : "0 1px 1px rgba(0,0,0,0.35)",
    opacity: disabled ? 0.5 : 1,
    filter: disabled ? "saturate(0.3)" : undefined,
    pointerEvents: disabled ? "none" : undefined,
    textDecoration: "none",
    whiteSpace: "nowrap",
    ...style,
  };

  const handlers = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPress(false);
    },
    onMouseDown: () => setPress(true),
    onMouseUp: () => setPress(false),
  };

  if (href && !disabled) {
    return (
      <Link href={href} title={title} style={css} {...handlers} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      style={css}
      {...handlers}
    >
      {children}
    </button>
  );
}
