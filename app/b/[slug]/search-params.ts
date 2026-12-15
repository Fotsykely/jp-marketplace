import { parseCatalogueQuery, type RawSearchParams } from "@/app/catalogue/search-params";

/** Paramètres d'URL d'une vitrine : la recherche et la page, avec les mêmes règles que le catalogue. */
export type StorefrontQuery = { q?: string; page: number };

/** Les valeurs invalides sont ignorées (jamais d'erreur) : l'URL est une entrée utilisateur non fiable. */
export function parseStorefrontQuery(raw: RawSearchParams): StorefrontQuery {
  const { q, page } = parseCatalogueQuery(raw);
  return { q, page };
}

/** Adresse d'une vitrine (et d'une page de ses résultats) : la page 1 et l'absence de recherche restent sans paramètre. */
export function storefrontHref(slug: string, query: StorefrontQuery, overrides: Partial<StorefrontQuery> = {}): string {
  const merged = { ...query, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.page > 1) params.set("page", String(merged.page));

  const queryString = params.toString();
  const base = `/b/${slug}`;
  return queryString ? `${base}?${queryString}` : base;
}
