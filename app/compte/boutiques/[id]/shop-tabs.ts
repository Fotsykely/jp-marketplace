import { normalizePage } from "@/domain/shared/pagination";

/** Les onglets de la page « Gérer une boutique », pilotés par `?onglet=` : un lien par onglet, le serveur ne charge que l'actif. */
export const SHOP_TABS = [
  { id: "infos", label: "Infos" },
  { id: "articles", label: "Articles" },
] as const;

export type ShopTabId = (typeof SHOP_TABS)[number]["id"];

export const DEFAULT_SHOP_TAB: ShopTabId = "infos";

/** Au-delà, la page n'existe de toute façon pas ; sans plafond, un nombre démesuré ferait refuser la requête par l'API. */
const MAX_PAGE = 10_000;

function firstValue(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

/** Le paramètre vient de l'URL, donc de n'importe qui : tout ce qui n'est pas un onglet connu donne l'onglet par défaut. */
export function parseShopTab(raw: string | string[] | undefined): ShopTabId {
  const value = firstValue(raw);
  return SHOP_TABS.find((tab) => tab.id === value)?.id ?? DEFAULT_SHOP_TAB;
}

/** Numéro de page de l'onglet « Articles » : un entier entre 1 et `MAX_PAGE`, 1 pour tout ce qui n'en est pas un. */
export function parseShopPage(raw: string | string[] | undefined): number {
  return Math.min(normalizePage(Number(firstValue(raw))), MAX_PAGE);
}

/** Adresse d'un onglet (et d'une page de cet onglet) : le défaut et la page 1 restent sans paramètre. */
export function shopTabHref(shopId: string, tab: ShopTabId, page = 1): string {
  const params = new URLSearchParams();
  if (tab !== DEFAULT_SHOP_TAB) params.set("onglet", tab);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();
  const base = `/compte/boutiques/${shopId}`;
  return query ? `${base}?${query}` : base;
}
