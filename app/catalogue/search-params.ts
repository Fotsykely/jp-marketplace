import { CONDITIONS, ITEM_SORTS, type Condition, type ItemSort } from "@/domain/items/item";
import { normalizePage } from "@/domain/shared/pagination";

export type RawSearchParams = Record<string, string | string[] | undefined>;

/** Paramètres d'URL du catalogue (noms en français), déjà validés. */
export type CatalogueQuery = {
  q?: string;
  categorie?: string;
  prixMin?: number;
  prixMax?: number;
  etat?: Condition;
  tri: ItemSort;
  page: number;
};

const MAX_QUERY_LENGTH = 100;
const DEFAULT_SORT: ItemSort = "newest";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseAmount(value: string | undefined): number | undefined {
  if (!value?.trim()) return undefined;
  const amount = Number(value.replace(",", "."));
  return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
}

function oneOf<T extends string>(allowed: readonly T[], value: string | undefined): T | undefined {
  return allowed.find((candidate) => candidate === value);
}

/** Les valeurs invalides sont ignorées (jamais d'erreur) : l'URL est une entrée utilisateur non fiable. */
export function parseCatalogueQuery(raw: RawSearchParams): CatalogueQuery {
  const q = first(raw.q)?.trim().slice(0, MAX_QUERY_LENGTH);
  const categorie = first(raw.categorie)?.trim();

  return {
    q: q || undefined,
    categorie: categorie || undefined,
    prixMin: parseAmount(first(raw.prix_min)),
    prixMax: parseAmount(first(raw.prix_max)),
    etat: oneOf(CONDITIONS, first(raw.etat)),
    tri: oneOf(ITEM_SORTS, first(raw.tri)) ?? DEFAULT_SORT,
    page: normalizePage(Number(first(raw.page))),
  };
}

/** URL du catalogue pour une requête, en omettant les valeurs par défaut. */
export function catalogueHref(query: CatalogueQuery, overrides: Partial<CatalogueQuery> = {}): string {
  const merged = { ...query, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.categorie) params.set("categorie", merged.categorie);
  if (merged.prixMin !== undefined) params.set("prix_min", String(merged.prixMin));
  if (merged.prixMax !== undefined) params.set("prix_max", String(merged.prixMax));
  if (merged.etat) params.set("etat", merged.etat);
  if (merged.tri !== DEFAULT_SORT) params.set("tri", merged.tri);
  if (merged.page > 1) params.set("page", String(merged.page));
  const queryString = params.toString();
  return queryString ? `/catalogue?${queryString}` : "/catalogue";
}

export function countActiveFilters(query: CatalogueQuery): number {
  return [query.q, query.categorie, query.prixMin, query.prixMax, query.etat].filter(
    (value) => value !== undefined,
  ).length;
}
