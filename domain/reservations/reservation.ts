import type { ItemStatus } from "@/domain/items/item";

export const RESERVATION_ROLES = ["Seller", "Buyer"] as const;
export type ReservationRole = (typeof RESERVATION_ROLES)[number];

/**
 * Une réservation, ou la vente qui en est issue, vue par le vendeur ou par l'acheteur.
 * Un article que le vendeur a déclaré « vendu ailleurs » n'a pas d'offre derrière lui : prix convenu,
 * autre personne et dates de réservation sont alors vides.
 */
export type Reservation = {
  itemId: string;
  itemTitle: string;
  itemPhotoUrl: string | null;
  itemPrice: number;
  itemStatus: ItemStatus;
  offerId: string | null;
  agreedPrice: number | null;
  /** L'acheteur quand je suis le vendeur, le vendeur quand je suis l'acheteur. */
  otherPartyId: string | null;
  otherPartyUserName: string | null;
  reservedAt: string | null;
  /** Fin automatique de la réservation ; vide une fois l'article vendu. */
  expiresAt: string | null;
  soldAt: string | null;
};

/** Comment joindre l'AUTRE personne d'une réservation, pour organiser la remise. */
export type Contact = {
  userId: string;
  userName: string;
  /** Tel que la personne l'a saisi, pour l'affichage. */
  phoneNumber: string;
  /** « +261341234567 » : pour les liens `tel:` et WhatsApp. */
  phoneInternational: string;
  isWhatsApp: boolean;
};
