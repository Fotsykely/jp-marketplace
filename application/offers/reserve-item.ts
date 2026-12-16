import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";

export class ReserveItemUseCase {
  constructor(private readonly offers: OfferRepository) {}

  /** Prend l'article au prix affiché. Les refus (déjà réservé, trop de réservations, téléphone manquant…) viennent de l'API. */
  execute(input: { itemId: string; token: string }): Promise<Offer> {
    return this.offers.reserve(input.itemId, input.token);
  }
}
