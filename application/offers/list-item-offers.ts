import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class ListItemOffersUseCase {
  constructor(private readonly offers: OfferRepository) {}

  /** Réservé au vendeur de l'annonce (403 sinon). */
  execute(input: {
    itemId: string;
    page?: number;
    pageSize?: number;
    token: string;
  }): Promise<Paged<Offer>> {
    return this.offers.listForItem(
      input.itemId,
      { page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
