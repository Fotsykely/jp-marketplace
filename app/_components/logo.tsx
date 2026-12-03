import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="JP Marketplace, accueil"
      className={cn("inline-flex items-center gap-2 text-lg font-bold uppercase tracking-tight", className)}
    >
      <span className="border-2 border-ink bg-brand px-2 py-0.5 text-ink">JP</span>
      <span className={cn("hidden sm:inline", inverted ? "text-paper" : "text-ink")}>Marketplace</span>
    </Link>
  );
}
