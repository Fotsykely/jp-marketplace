import "server-only";

import { GetReservationContactUseCase } from "@/application/reservations/get-reservation-contact";
import { ListReservationsUseCase } from "@/application/reservations/list-reservations";
import { HttpReservationRepository } from "@/infrastructure/http/http-reservation-repository";

const reservationRepository = new HttpReservationRepository();

export const listReservations = new ListReservationsUseCase(reservationRepository);
export const getReservationContact = new GetReservationContactUseCase(reservationRepository);
