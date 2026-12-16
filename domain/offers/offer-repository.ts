import type { PageRequest, Paged } from "@/domain/shared/pagination";
import type { Offer, OfferStatus } from "./offer";

export interface OfferRepository {
  make(itemId: string, amount: number, token: string): Promise<Offer>;
  /** « Réserver » : prend l'article au prix affiché pour 48 h, sans attendre le vendeur. L'offre créée est déjà acceptée. */
  reserve(itemId: string, token: string): Promise<Offer>;
  /** Vendeur uniquement : offres reçues sur une de ses annonces. */
  listForItem(itemId: string, request: PageRequest, token: string): Promise<Paged<Offer>>;
  /** Offres reçues sur toutes mes annonces ; celles qui attendent ma réponse d'abord. */
  listReceived(request: PageRequest & { status?: OfferStatus }, token: string): Promise<Paged<Offer>>;
  /** Offres de ma négociation ; les contre-offres qui attendent ma réponse d'abord. */
  listMine(request: PageRequest, token: string): Promise<Paged<Offer>>;
  accept(offerId: string, token: string): Promise<Offer>;
  decline(offerId: string, token: string): Promise<Offer>;
  /** Répond par un autre prix : renvoie la nouvelle offre (l'ancienne devient « Countered »). */
  counter(offerId: string, amount: number, token: string): Promise<Offer>;
}
