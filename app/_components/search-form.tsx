import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

/** Formulaire GET (vers le catalogue par défaut) : fonctionne sans JavaScript. */
export function SearchForm({
  className,
  id = "recherche",
  action = "/catalogue",
  label = "Rechercher un article ou une marque",
  placeholder = "Rechercher un article, une marque…",
  defaultValue,
}: {
  className?: string;
  id?: string;
  /** Page qui affiche les résultats ; elle lit le paramètre `q`. */
  action?: string;
  label?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <form action={action} role="search" className={cn("flex w-full", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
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
