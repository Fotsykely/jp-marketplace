import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class ListMyOffersUseCase {
  constructor(private readonly offers: OfferRepository) {}

  execute(input: { page?: number; pageSize?: number; token: string }): Promise<Paged<Offer>> {
    return this.offers.listMine(
      { page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
