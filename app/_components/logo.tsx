import Link from "next/link";

import { cn } from "@/lib/utils";

/** Tracés de « JP » (Space Grotesk 700) : le logo ne dépend pas du chargement de la police. */
const JP_PATH =
  "M21.16 50.36Q18.35 50.36 16.7 48.83Q15.05 47.3 15.05 44.54V42.82H18.48V44.54Q18.48 45.76 19.16 46.45Q19.83 47.14 21.06 47.14Q22.2 47.14 22.84 46.46Q23.47 45.79 23.47 44.54V34.92H20.35V31.8H28.99V34.92H26.91V44.54Q26.91 47.37 25.37 48.87Q23.84 50.36 21.16 50.36Z M31.79 50V31.8H39.28Q41 31.8 42.31 32.49Q43.62 33.18 44.36 34.43Q45.11 35.67 45.11 37.39V37.75Q45.11 39.44 44.34 40.7Q43.57 41.97 42.26 42.66Q40.95 43.34 39.28 43.34H35.23V50ZM35.23 40.22H38.94Q40.17 40.22 40.92 39.55Q41.67 38.87 41.67 37.7V37.44Q41.67 36.27 40.92 35.6Q40.17 34.92 38.94 34.92H35.23Z";

/**
 * Étiquette de prix « JP ». L'ombre dure suit `currentColor` : encre sur fond clair, blanc sur fond noir.
 * Les fichiers du logo (SVG, favicon) sont dans `public/brand/` et `app/icon.svg`.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={cn("size-10 shrink-0", className)}>
      <polygon points="24,6 44,6 56,18 56,64 12,64 12,18" fill="currentColor" />
      <path d="M30 17 C 30 -2, 52 -2, 52 10" fill="none" stroke="currentColor" strokeWidth="3" />
      <polygon
        points="20,2 40,2 52,14 52,60 8,60 8,14"
        fill="#FFD400"
        stroke="#0A0A0A"
        strokeWidth="3"
        strokeLinejoin="miter"
      />
      <circle cx="30" cy="15" r="4.5" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2.5" />
      <path d={JP_PATH} fill="#0A0A0A" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="JP Marketplace, accueil"
      className={cn("inline-flex items-center gap-2 text-lg font-bold uppercase tracking-tight", className)}
    >
      <LogoMark className={inverted ? "text-paper" : "text-ink"} />
      <span className={cn("hidden sm:inline", inverted ? "text-paper" : "text-ink")}>Marketplace</span>
    </Link>
  );
}
