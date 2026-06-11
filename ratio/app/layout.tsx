import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { NavBar } from "@/components/NavBar";

export const metadata: Metadata = {
  title: "Ratio: Commentary Drill",
  description: "Practice writing commentary, one quote at a time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4 flex-wrap">
            <Link href="/" className="text-xl font-bold tracking-tight text-gray-900 no-underline">
              Ratio
            </Link>
            <NavBar />
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
