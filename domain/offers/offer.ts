import type { ItemStatus } from "@/domain/items/item";

export const OFFER_STATUSES = ["Pending", "Accepted", "Declined", "Cancelled", "Countered"] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

/** Qui a mis ce prix sur la table. L'autre partie est celle qui doit répondre. */
export const OFFER_PARTIES = ["Buyer", "Seller"] as const;
export type OfferParty = (typeof OFFER_PARTIES)[number];

/**
 * Une proposition de prix. Elle part de l'acheteur ; le vendeur (puis l'acheteur…) peut répondre par un autre prix :
 * l'offre précédente devient « Countered » et la nouvelle proposition est une nouvelle offre.
 */
export type Offer = {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  itemStatus: ItemStatus;
  itemPhotoUrl: string | null;
  sellerId: string;
  sellerUserName: string;
  buyerId: string;
  buyerUserName: string;
  amount: number;
  status: OfferStatus;
  createdAt: string;
  respondedAt: string | null;
  proposedBy: OfferParty;
};

/** Celui qui peut accepter, refuser ou contre-proposer : l'autre partie que celle qui a proposé le prix. */
export function responderId(offer: Pick<Offer, "proposedBy" | "sellerId" | "buyerId">): string {
  return offer.proposedBy === "Buyer" ? offer.sellerId : offer.buyerId;
}

export function isPending(offer: Pick<Offer, "status">): boolean {
  return offer.status === "Pending";
}

/** C'est à cette personne de répondre (accepter, refuser ou contre-proposer). */
export function isWaitingForMyAnswer(offer: Offer, userId: string | null | undefined): boolean {
  return userId != null && isPending(offer) && responderId(offer) === userId;
}

/** L'offre est acceptée et l'article est toujours réservé : l'acheteur a ses 48 h pour la remise. */
export function isReservedForBuyer(offer: Pick<Offer, "status" | "itemStatus">): boolean {
  return offer.status === "Accepted" && offer.itemStatus === "Reserved";
}
