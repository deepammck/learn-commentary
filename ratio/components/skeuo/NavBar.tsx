"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { palette, chromeSurface, btnRest, btnHover, btnActive } from "@/lib/skeuo";
import { LED } from "./LED";

const LINKS = [
  { href: "/", label: "Drill" },
  { href: "/guide", label: "Guide" },
  { href: "/review", label: "Review" },
  { href: "/leaderboard", label: "Board" },
  { href: "/settings", label: "Setup" },
];

function NavTab({ href, label, active }: { href: string; label: string; active: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <Link
      href={href}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 12px",
        borderRadius: 999,
        background: chromeSurface,
        boxShadow: active ? btnActive : hover ? btnHover : btnRest,
        transform: active ? "translateY(1px)" : hover ? "translateY(-1px)" : "none",
        transition: "transform 0.12s ease, box-shadow 0.12s ease",
        fontFamily: "var(--font-mono), ui-monospace, monospace",
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        textDecoration: "none",
        color: active ? palette.ink : palette.silk,
        textShadow: "0 1px 0 rgba(255,255,255,0.65)",
      }}
    >
      <LED color="cyan" lit={active} size={7} />
      {label}
    </Link>
  );
}

export function NavBar() {
  const pathname = usePathname();
  return (
    <nav style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {LINKS.map((l) => (
        <NavTab
          key={l.href}
          href={l.href}
          label={l.label}
          active={l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)}
        />
      ))}
    </nav>
  );
}
