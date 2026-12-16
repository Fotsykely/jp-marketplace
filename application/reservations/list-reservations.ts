import type { ItemStatus } from "@/domain/items/item";
import type { Reservation, ReservationRole } from "@/domain/reservations/reservation";
import type { ReservationRepository } from "@/domain/reservations/reservation-repository";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class ListReservationsUseCase {
  constructor(private readonly reservations: ReservationRepository) {}

  execute(input: {
    role: ReservationRole;
    status?: Exclude<ItemStatus, "Available">;
    page?: number;
    pageSize?: number;
    token: string;
  }): Promise<Paged<Reservation>> {
    return this.reservations.list(
      input.role,
      { status: input.status, page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
