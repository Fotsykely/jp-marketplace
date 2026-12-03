import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { visiblePages } from "@/lib/visible-pages";
import { cn } from "@/lib/utils";

const cell =
  "inline-flex h-11 min-w-11 items-center justify-center border-2 border-ink px-3 text-sm font-bold";

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={cn(cell, "bg-paper hover:bg-brand")}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1">Précédent</span>
        </Link>
      ) : null}
      {visiblePages(page, totalPages).map((entry, index) =>
        entry === "gap" ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 font-bold">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            aria-label={`Page ${entry}`}
            aria-current={entry === page ? "page" : undefined}
            className={cn(cell, entry === page ? "bg-ink text-paper" : "bg-paper hover:bg-brand")}
          >
            {entry}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={cn(cell, "bg-paper hover:bg-brand")}>
          <span className="sr-only sm:not-sr-only sm:mr-1">Suivant</span>
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
