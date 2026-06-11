"use client";

import { type ReactNode } from "react";
import { palette, chromeSurface } from "@/lib/skeuo";

/**
 * Physical sliding toggle. Recessed gorge track + chrome cap that slides and
 * lights the channel cyan when ON. Replaces flat checkboxes.
 */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
}) {
  const W = 52;
  const H = 28;
  const cap = 22;

  const sw = (
    <button
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        width: W,
        height: H,
        flexShrink: 0,
        border: "none",
        borderRadius: 999,
        cursor: disabled ? "not-allowed" : "pointer",
        padding: 0,
        // Recessed channel — gorge with optional cyan glow when ON.
        background: checked
          ? "linear-gradient(180deg, #0a3b44 0%, #0d525f 100%)"
          : "linear-gradient(180deg, #0a0c0e 0%, #15181c 100%)",
        boxShadow: checked
          ? `inset 0 2px 5px rgba(0,0,0,0.7), inset 0 1px 2px rgba(0,0,0,0.5), inset 0 -1px 0 ${palette.cyanGlow}0.35), inset 0 0 12px ${palette.cyanGlow}0.3), 0 1px 0 rgba(255,255,255,0.5)`
          : `inset 0 2px 5px rgba(0,0,0,0.7), inset 0 1px 2px rgba(0,0,0,0.5), inset 0 -1px 0 rgba(255,255,255,0.05), 0 1px 0 rgba(255,255,255,0.5)`,
        opacity: disabled ? 0.5 : 1,
        transition: "background 0.15s ease, box-shadow 0.15s ease",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: (H - cap) / 2,
          left: checked ? W - cap - 3 : 3,
          width: cap,
          height: cap,
          borderRadius: "50%",
          background: chromeSurface,
          boxShadow:
            "inset 0 1px 1px rgba(255,255,255,0.95), inset 0 -2px 3px rgba(0,0,0,0.25), 0 1px 2px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)",
          transition: "left 0.16s cubic-bezier(0.4,0.1,0.3,1)",
        }}
      />
    </button>
  );

  if (!label) return sw;

  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 14,
        color: palette.ink,
      }}
    >
      {sw}
      <span>{label}</span>
    </label>
  );
}
