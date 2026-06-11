import type { CSSProperties, ReactNode } from "react";
import { panelShadow, subPlateShadow, panelSurface } from "@/lib/skeuo";
import { Screw } from "./Screw";

/**
 * Raised brushed-aluminium faceplate. Hero shadow stack + bevel borders.
 * `screws` adds machined hardware at the four corners (metal only).
 * `variant="sub"` is a lighter nested relief plate inside another panel.
 */
export function Panel({
  children,
  screws = false,
  variant = "main",
  radius = 16,
  style,
  className,
}: {
  children: ReactNode;
  screws?: boolean;
  variant?: "main" | "sub";
  radius?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <section
      className={className}
      style={{
        position: "relative",
        borderRadius: radius,
        background: panelSurface,
        boxShadow: variant === "sub" ? subPlateShadow : panelShadow,
        padding: variant === "sub" ? 16 : 24,
        ...style,
      }}
    >
      {screws && (
        <>
          <Screw style={{ top: 9, left: 9 }} slot={45} />
          <Screw style={{ top: 9, right: 9 }} slot={-30} />
          <Screw style={{ bottom: 9, left: 9 }} slot={70} />
          <Screw style={{ bottom: 9, right: 9 }} slot={20} />
        </>
      )}
      {children}
    </section>
  );
}
