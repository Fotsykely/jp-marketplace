/** Les onglets de la page « Gérer une boutique », pilotés par `?onglet=` : un lien par onglet, le serveur ne charge que l'actif. */
export const SHOP_TABS = [{ id: "infos", label: "Infos" }] as const;

export type ShopTabId = (typeof SHOP_TABS)[number]["id"];

export const DEFAULT_SHOP_TAB: ShopTabId = "infos";

/** Le paramètre vient de l'URL, donc de n'importe qui : tout ce qui n'est pas un onglet connu donne l'onglet par défaut. */
export function parseShopTab(raw: string | string[] | undefined): ShopTabId {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return SHOP_TABS.find((tab) => tab.id === value)?.id ?? DEFAULT_SHOP_TAB;
}

export function shopTabHref(shopId: string, tab: ShopTabId): string {
  const base = `/compte/boutiques/${shopId}`;
  return tab === DEFAULT_SHOP_TAB ? base : `${base}?onglet=${tab}`;
}
