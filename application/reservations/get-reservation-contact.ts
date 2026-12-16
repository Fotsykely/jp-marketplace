import type { Contact } from "@/domain/reservations/reservation";
import type { ReservationRepository } from "@/domain/reservations/reservation-repository";

export class GetReservationContactUseCase {
  constructor(private readonly reservations: ReservationRepository) {}

  /** L'API le réserve au vendeur et à l'acheteur, tant que l'article est réservé (403 / 409 sinon). */
  execute(input: { itemId: string; token: string }): Promise<Contact> {
    return this.reservations.getContact(input.itemId, input.token);
  }
}
