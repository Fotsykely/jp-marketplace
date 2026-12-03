import type { PageRequest, Paged } from "@/domain/shared/pagination";
import type { Offer } from "./offer";

export interface OfferRepository {
  make(itemId: string, amount: number, token: string): Promise<Offer>;
  /** Vendeur uniquement : offres reçues sur une de ses annonces. */
  listForItem(itemId: string, request: PageRequest, token: string): Promise<Paged<Offer>>;
  /** Offres que j'ai faites. */
  listMine(request: PageRequest, token: string): Promise<Paged<Offer>>;
  accept(offerId: string, token: string): Promise<Offer>;
  decline(offerId: string, token: string): Promise<Offer>;
}
