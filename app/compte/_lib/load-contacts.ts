import "server-only";

import type { Contact, Reservation } from "@/domain/reservations/reservation";
import { ConflictError, ForbiddenError } from "@/domain/shared/errors";
import { getReservationContact } from "@/infrastructure/container/reservations";

/**
 * Le contact de l'autre personne pour chaque réservation en cours (clé : identifiant de l'article).
 * Une réservation qui vient de se terminer (409) ou dont on n'est plus partie (403) n'a simplement pas de contact.
 */
export async function loadContacts(
  reservations: readonly Reservation[],
  token: string,
): Promise<Map<string, Contact | null>> {
  const entries = await Promise.all(
    reservations.map(async (reservation): Promise<[string, Contact | null]> => {
      try {
        return [reservation.itemId, await getReservationContact.execute({ itemId: reservation.itemId, token })];
      } catch (error) {
        if (error instanceof ConflictError || error instanceof ForbiddenError) return [reservation.itemId, null];
        throw error;
      }
    }),
  );
  return new Map(entries);
}
