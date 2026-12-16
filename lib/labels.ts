import type { Condition, ItemSort, ItemStatus } from "@/domain/items/item";
import type { OfferStatus } from "@/domain/offers/offer";
import type { ShopStatus } from "@/domain/shops/shop";

export const CONDITION_LABELS: Record<Condition, string> = {
  NewWithTags: "Neuf avec étiquette",
  NewWithoutTags: "Neuf sans étiquette",
  VeryGood: "Très bon état",
  Good: "Bon état",
  Satisfactory: "État satisfaisant",
};

export const ITEM_STATUS_LABELS: Record<ItemStatus, string> = {
  Available: "Disponible",
  Reserved: "Réservé",
  Sold: "Vendu",
};

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  Pending: "En attente",
  Accepted: "Acceptée",
  Declined: "Refusée",
  Cancelled: "Annulée",
  Countered: "Contre-proposée",
};

export const SHOP_STATUS_LABELS: Record<ShopStatus, string> = {
  Active: "En ligne",
  Paused: "En pause",
};

export const SORT_LABELS: Record<ItemSort, string> = {
  newest: "Plus récents",
  price_asc: "Prix croissant",
  price_desc: "Prix décroissant",
};
