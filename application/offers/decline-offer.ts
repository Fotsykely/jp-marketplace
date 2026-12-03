import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";

export class DeclineOfferUseCase {
  constructor(private readonly offers: OfferRepository) {}

  execute(input: { offerId: string; token: string }): Promise<Offer> {
    return this.offers.decline(input.offerId, input.token);
  }
}
