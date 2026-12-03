export type Paged<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
};

export type PageRequest = { page?: number; pageSize?: number };

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export function totalPages(paged: Pick<Paged<unknown>, "totalCount" | "pageSize">): number {
  return Math.max(1, Math.ceil(paged.totalCount / paged.pageSize));
}

/** Ramène une page demandée (souvent issue d'une URL) à un entier ≥ 1. */
export function normalizePage(value: number | undefined): number {
  return Number.isInteger(value) && (value as number) >= 1 ? (value as number) : 1;
}

export function normalizePageSize(value: number | undefined): number {
  if (!Number.isInteger(value) || (value as number) < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(value as number, MAX_PAGE_SIZE);
}
