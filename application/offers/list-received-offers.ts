import type { Offer, OfferStatus } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class ListReceivedOffersUseCase {
  constructor(private readonly offers: OfferRepository) {}

  /** Offres sur toutes mes annonces, celles qui attendent ma réponse en premier. */
  execute(input: { status?: OfferStatus; page?: number; pageSize?: number; token: string }): Promise<Paged<Offer>> {
    return this.offers.listReceived(
      { status: input.status, page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
