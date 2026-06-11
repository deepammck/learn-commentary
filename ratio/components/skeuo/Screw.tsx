import type { CSSProperties } from "react";
import { screwShadow } from "@/lib/skeuo";

/**
 * Machined screw head — radial-gradient sphere + 5-layer shadow + torx slot.
 * Golden §4. Place on METAL only (panel corners), never on glass/displays.
 */
export function Screw({
  size = 9,
  style,
  slot = 45,
}: {
  size?: number;
  style?: CSSProperties;
  slot?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at 32% 26%, #b9bec4 0%, #9aa0a7 22%, #6f757c 55%, #4a4f55 100%)",
        boxShadow: screwShadow,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `linear-gradient(${slot}deg, transparent 38%, rgba(0,0,0,0.55) 42%, rgba(0,0,0,0.55) 58%, transparent 62%)`,
          pointerEvents: "none",
        }}
      />
    </span>
  );
}
