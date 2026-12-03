import Link from "next/link";
import { X } from "lucide-react";

import type { Category } from "@/domain/categories/category";
import { formatPrice } from "@/lib/format";
import { CONDITION_LABELS } from "@/lib/labels";
import { catalogueHref, type CatalogueQuery } from "../search-params";

/** Pastilles des filtres actifs, chacune avec un lien qui la retire. */
export function ActiveFilters({ query, category }: { query: CatalogueQuery; category?: Category }) {
  const chips: Array<{ label: string; href: string }> = [];
  const without = (overrides: Partial<CatalogueQuery>) => catalogueHref(query, { ...overrides, page: 1 });

  if (query.q) chips.push({ label: `« ${query.q} »`, href: without({ q: undefined }) });
  if (category) chips.push({ label: category.name, href: without({ categorie: undefined }) });
  if (query.prixMin !== undefined) {
    chips.push({ label: `Dès ${formatPrice(query.prixMin)}`, href: without({ prixMin: undefined }) });
  }
  if (query.prixMax !== undefined) {
    chips.push({ label: `Jusqu'à ${formatPrice(query.prixMax)}`, href: without({ prixMax: undefined }) });
  }
  if (query.etat) chips.push({ label: CONDITION_LABELS[query.etat], href: without({ etat: undefined }) });

  if (chips.length === 0) return null;

  return (
    <ul aria-label="Filtres actifs" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link
            href={chip.href}
            className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-brand px-3 text-sm font-bold hover:bg-brand-soft"
          >
            {chip.label}
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Retirer ce filtre</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
