import type { ItemStatus } from "@/domain/items/item";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import type { Contact, Reservation, ReservationRole } from "./reservation";

export interface ReservationRepository {
  /** Mes articles réservés puis vendus (côté vendeur), ou mes achats (côté acheteur). Réservés d'abord, la fin la plus proche en tête. */
  list(
    role: ReservationRole,
    request: PageRequest & { status?: Exclude<ItemStatus, "Available"> },
    token: string,
  ): Promise<Paged<Reservation>>;
  /** Le contact de l'autre personne : réservé au vendeur et à l'acheteur, pendant que l'article est réservé. */
  getContact(itemId: string, token: string): Promise<Contact>;
}
