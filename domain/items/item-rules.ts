import type { ItemDetail } from "./item";

/** Limites imposées par l'API pour les photos (contrôlées aussi côté serveur). */
export const MAX_PHOTOS_PER_ITEM = 8;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

type ItemOwnership = Pick<ItemDetail, "seller" | "status">;

export function isSeller(item: Pick<ItemDetail, "seller">, userId: string | null | undefined): boolean {
  return userId != null && item.seller.id === userId;
}

/** L'API refuse la modification d'une annonce qui n'est plus disponible (409). */
export function canEditItem(item: ItemOwnership, userId: string | null | undefined): boolean {
  return isSeller(item, userId) && item.status === "Available";
}

/** Suppression refusée pour un article réservé (409). Un paiement existant est aussi bloquant, mais seule l'API le sait. */
export function canDeleteItem(item: ItemOwnership, userId: string | null | undefined): boolean {
  return isSeller(item, userId) && item.status !== "Reserved";
}

export function canCancelReservation(item: ItemOwnership, userId: string | null | undefined): boolean {
  return isSeller(item, userId) && item.status === "Reserved";
}

/** Le vendeur clôt la vente : article réservé (remise faite) ou encore disponible (vendu ailleurs). Un article vendu l'est pour toujours. */
export function canMarkSold(item: ItemOwnership, userId: string | null | undefined): boolean {
  return isSeller(item, userId) && item.status !== "Sold";
}

export function canMakeOffer(item: ItemOwnership, userId: string | null | undefined): boolean {
  return userId != null && !isSeller(item, userId) && item.status === "Available";
}

/** « Réserver » au prix affiché : mêmes conditions qu'une offre. */
export const canReserve = canMakeOffer;

/** Une offre doit être strictement inférieure au prix demandé (règle de l'API). */
export function validateOfferAmount(amount: number, price: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "Saisis un montant supérieur à 0.";
  if (amount >= price) return "L'offre doit être inférieure au prix demandé.";
  return null;
}

export function validatePhotoFile(
  file: { type: string; size: number },
  existingPhotoCount: number,
): string | null {
  if (existingPhotoCount >= MAX_PHOTOS_PER_ITEM) {
    return `Maximum ${MAX_PHOTOS_PER_ITEM} photos par annonce.`;
  }
  if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return "Format non pris en charge (JPEG, PNG ou WebP).";
  }
  if (file.size > MAX_PHOTO_BYTES) return "Photo trop lourde (5 Mo maximum).";
  return null;
}
