export type Paged<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
};

export type PageRequest = { page?: number; pageSize?: number };

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
/** Au-delà, la page n'existe de toute façon pas ; sans plafond, un nombre démesuré (`?page=1e20`) fait refuser la requête par l'API. */
export const MAX_PAGE = 10_000;

export function totalPages(paged: Pick<Paged<unknown>, "totalCount" | "pageSize">): number {
  return Math.max(1, Math.ceil(paged.totalCount / paged.pageSize));
}

/** Ramène une page demandée (souvent issue d'une URL) à un entier entre 1 et `MAX_PAGE`. */
export function normalizePage(value: number | undefined): number {
  return Number.isInteger(value) && (value as number) >= 1 ? Math.min(value as number, MAX_PAGE) : 1;
}

export function normalizePageSize(value: number | undefined): number {
  if (!Number.isInteger(value) || (value as number) < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(value as number, MAX_PAGE_SIZE);
}
