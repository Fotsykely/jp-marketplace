import type { Category } from "@/domain/categories/category";
import type { ShopRef } from "@/domain/shops/shop";

export const CONDITIONS = [
  "NewWithTags",
  "NewWithoutTags",
  "VeryGood",
  "Good",
  "Satisfactory",
] as const;
export type Condition = (typeof CONDITIONS)[number];

export const ITEM_STATUSES = ["Available", "Reserved", "Sold"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const ITEM_SORTS = ["newest", "price_asc", "price_desc"] as const;
export type ItemSort = (typeof ITEM_SORTS)[number];

export type ItemSummary = {
  id: string;
  title: string;
  price: number;
  brand: string | null;
  size: string | null;
  condition: Condition;
  status: ItemStatus;
  coverPhotoUrl: string | null;
  sellerUserName: string;
  shop: ShopRef;
  createdAt: string;
};

export type SellerRef = {
  id: string;
  userName: string;
  city: string | null;
};

export type ItemDetail = {
  id: string;
  title: string;
  description: string;
  price: number;
  brand: string | null;
  size: string | null;
  condition: Condition;
  status: ItemStatus;
  category: Category;
  seller: SellerRef;
  shop: ShopRef;
  photoUrls: string[];
  createdAt: string;
  updatedAt: string | null;
};

export type ItemPhoto = {
  id: number;
  url: string;
  position: number;
};

/** Contenu d'une annonce tel que saisi par le vendeur (création et modification). */
export type ItemDraft = {
  title: string;
  description: string;
  price: number;
  brand: string | null;
  size: string | null;
  condition: Condition;
  categoryId: number;
};

/** Création : la boutique est obligatoire (l'API refuse un article sans boutique). */
export type NewItemDraft = ItemDraft & { shopId: string };

/**
 * Modification : `shopId` absent = l'article reste dans sa boutique ; sinon il passe dans cette autre boutique active
 * du même vendeur (seul un article encore disponible peut changer de boutique).
 */
export type ItemChanges = ItemDraft & { shopId?: string };

export type ItemFilters = {
  q?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  condition?: Condition;
  sellerId?: string;
  shopId?: string;
  sort?: ItemSort;
  page?: number;
  pageSize?: number;
};
