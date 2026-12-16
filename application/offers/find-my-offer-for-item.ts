import type { Offer } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { MAX_PAGE_SIZE } from "@/domain/shared/pagination";

const MAX_PAGES_SCANNED = 10;

/** Priorité d'affichage : la réservation d'abord, puis la proposition en attente, puis la plus récente. */
const STATUS_PRIORITY: Record<Offer["status"], number> = {
  Accepted: 0,
  Pending: 1,
  Declined: 2,
  Cancelled: 3,
  Countered: 4,
};

export function pickMostRelevantOffer(offers: readonly Offer[]): Offer | null {
  const sorted = [...offers].sort(
    (a, b) =>
      STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] ||
      b.createdAt.localeCompare(a.createdAt),
  );
  return sorted[0] ?? null;
}

/** L'API n'a pas de « mon offre sur cet article » : on parcourt mes offres (liste bornée). */
export class FindMyOfferForItemUseCase {
  constructor(private readonly offers: OfferRepository) {}

  async execute(input: { itemId: string; token: string }): Promise<Offer | null> {
    const matching: Offer[] = [];
    for (let page = 1; page <= MAX_PAGES_SCANNED; page += 1) {
      const result = await this.offers.listMine({ page, pageSize: MAX_PAGE_SIZE }, input.token);
      matching.push(...result.items.filter((offer) => offer.itemId === input.itemId));
      if (page * result.pageSize >= result.totalCount) break;
    }
    return pickMostRelevantOffer(matching);
  }
}
