import "server-only";

import type { ItemStatus } from "@/domain/items/item";
import type { Contact, Reservation, ReservationRole } from "@/domain/reservations/reservation";
import type { ReservationRepository } from "@/domain/reservations/reservation-repository";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import { apiRequest } from "./api-client";
import { contactSchema, pagedSchema, reservationSchema } from "./schemas";

export class HttpReservationRepository implements ReservationRepository {
  list(
    role: ReservationRole,
    request: PageRequest & { status?: Exclude<ItemStatus, "Available"> },
    token: string,
  ): Promise<Paged<Reservation>> {
    return apiRequest({
      path: "/users/me/reservations",
      token,
      query: { role, status: request.status, page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(reservationSchema),
    });
  }

  getContact(itemId: string, token: string): Promise<Contact> {
    return apiRequest({
      path: `/items/${encodeURIComponent(itemId)}/contact`,
      token,
      schema: contactSchema,
    });
  }
}
