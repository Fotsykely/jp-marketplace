import { normalizePage } from "@/domain/shared/pagination";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Numéro de page de l'URL, ramené à un entier valide. */
export async function readPage(searchParams: SearchParams): Promise<number> {
  return normalizePage(Number(first((await searchParams).page)));
}

/** Onglet demandé par l'URL (`?onglet=`) ; le premier de la liste s'il est absent ou inconnu. */
export async function readTab<const T extends readonly { id: string }[]>(
  tabs: T,
  searchParams: SearchParams,
): Promise<T[number]["id"]> {
  const requested = first((await searchParams).onglet);
  return tabs.find((tab) => tab.id === requested)?.id ?? tabs[0].id;
}
