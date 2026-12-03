import { validateOfferAmount } from "@/domain/items/item-rules";
import type { ItemRepository } from "@/domain/items/item-repository";
import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { ValidationError } from "@/domain/shared/errors";

export class MakeOfferUseCase {
  constructor(
    private readonly offers: OfferRepository,
    private readonly items: ItemRepository,
  ) {}

  async execute(input: { itemId: string; amount: number; token: string }): Promise<Offer> {
    const item = await this.items.getById(input.itemId);
    const problem = validateOfferAmount(input.amount, item.price);
    if (problem) throw new ValidationError(problem, { amount: [problem] });

    return this.offers.make(input.itemId, input.amount, input.token);
  }
}
