export const SHOP_STATUSES = ["Active", "Paused"] as const;
export type ShopStatus = (typeof SHOP_STATUSES)[number];

/** Pourquoi un slug est refusé. `Taken` n'est connu que de l'API (base de données). */
export const SLUG_PROBLEMS = ["Invalid", "Reserved", "Taken"] as const;
export type SlugProblem = (typeof SLUG_PROBLEMS)[number];

export const SHOP_IMAGE_KINDS = ["logo", "banner"] as const;
export type ShopImageKind = (typeof SHOP_IMAGE_KINDS)[number];

/** La boutique telle qu'elle apparaît sur un article ou un profil (de quoi afficher un lien vers `/b/[slug]`). */
export type ShopRef = {
  slug: string;
  name: string;
  logoUrl: string | null;
};

type ShopFields = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  city: string | null;
  contactPhone: string | null;
  createdAt: string;
  availableItemsCount: number;
};

/** Vue du propriétaire : toutes les boutiques du compte, en pause comprises. */
export type Shop = ShopFields & {
  status: ShopStatus;
  updatedAt: string | null;
};

/** Vitrine publique (`/b/[slug]`). L'API répond 404 pour une boutique en pause. */
export type PublicShop = ShopFields;

/** De quoi indexer une vitrine (sitemap) sans charger son contenu. */
export type ShopListEntry = {
  slug: string;
  name: string;
  updatedAt: string;
};

export type MyShops = {
  shops: Shop[];
  /** Nombre maximum de boutiques par compte (`Shops:MaxPerUser` côté API). */
  limit: number;
  used: number;
};

/** Contenu d'une boutique tel que saisi par son propriétaire (création et modification). */
export type ShopDraft = {
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  contactPhone: string | null;
};

export type SlugAvailability = {
  available: boolean;
  reason: SlugProblem | null;
  /** Premier slug libre proche de celui demandé (`mialy-2`), quand l'API en propose un. */
  suggestion: string | null;
};
