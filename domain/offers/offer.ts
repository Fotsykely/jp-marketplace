export const OFFER_STATUSES = ["Pending", "Accepted", "Declined", "Cancelled"] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

export type Offer = {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  buyerId: string;
  buyerUserName: string;
  amount: number;
  status: OfferStatus;
  createdAt: string;
  respondedAt: string | null;
};

/** L'acheteur peut payer quand son offre est acceptée et que l'article est réservé (48 h). */
export function isPayable(offer: Pick<Offer, "status">, itemStatus: string): boolean {
  return offer.status === "Accepted" && itemStatus === "Reserved";
}

export function isPending(offer: Pick<Offer, "status">): boolean {
  return offer.status === "Pending";
}
