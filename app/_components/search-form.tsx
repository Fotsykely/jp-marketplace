import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

/** Formulaire GET vers le catalogue : fonctionne sans JavaScript. */
export function SearchForm({ className, id = "recherche" }: { className?: string; id?: string }) {
  return (
    <form action="/catalogue" role="search" className={cn("flex w-full", className)}>
      <label htmlFor={id} className="sr-only">
        Rechercher un article ou une marque
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Rechercher un article, une marque…"
        className="h-11 min-w-0 flex-1 border-2 border-ink bg-paper px-3 text-base text-ink placeholder:text-muted-fg"
      />
      <button
        type="submit"
        aria-label="Lancer la recherche"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-l-0 border-ink bg-brand text-ink hover:bg-brand-soft"
      >
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}
