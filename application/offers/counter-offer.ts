import { validateCounterAmount } from "@/domain/offers/offer-rules";
import type { Offer, OfferParty } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { ValidationError } from "@/domain/shared/errors";

export class CounterOfferUseCase {
  constructor(private readonly offers: OfferRepository) {}

  /** `context` : la partie qui répond, le prix demandé et le prix actuellement sur la table (l'API vérifie les mêmes règles). */
  async execute(input: {
    offerId: string;
    amount: number;
    context: { by: OfferParty; price: number; otherAmount: number };
    token: string;
  }): Promise<Offer> {
    const problem = validateCounterAmount(input.amount, input.context);
    if (problem) throw new ValidationError(problem, { amount: [problem] });

    return this.offers.counter(input.offerId, input.amount, input.token);
  }
}
