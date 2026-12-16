import "server-only";

import type { Offer, OfferStatus } from "@/domain/offers/offer";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import { apiRequest } from "./api-client";
import { offerSchema, pagedSchema } from "./schemas";

export class HttpOfferRepository implements OfferRepository {
  make(itemId: string, amount: number, token: string): Promise<Offer> {
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(itemId)}/offers`,
      token,
      json: { amount },
      schema: offerSchema,
    });
  }

  reserve(itemId: string, token: string): Promise<Offer> {
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(itemId)}/reserve`,
      token,
      schema: offerSchema,
    });
  }

  listForItem(itemId: string, request: PageRequest, token: string): Promise<Paged<Offer>> {
    return apiRequest({
      path: `/items/${encodeURIComponent(itemId)}/offers`,
      token,
      query: { page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(offerSchema),
    });
  }

  listReceived(request: PageRequest & { status?: OfferStatus }, token: string): Promise<Paged<Offer>> {
    return apiRequest({
      path: "/users/me/received-offers",
      token,
      query: { status: request.status, page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(offerSchema),
    });
  }

  listMine(request: PageRequest, token: string): Promise<Paged<Offer>> {
    return apiRequest({
      path: "/users/me/offers",
      token,
      query: { page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(offerSchema),
    });
  }

  accept(offerId: string, token: string): Promise<Offer> {
    return apiRequest({
      method: "POST",
      path: `/offers/${encodeURIComponent(offerId)}/accept`,
      token,
      schema: offerSchema,
    });
  }

  decline(offerId: string, token: string): Promise<Offer> {
    return apiRequest({
      method: "POST",
      path: `/offers/${encodeURIComponent(offerId)}/decline`,
      token,
      schema: offerSchema,
    });
  }

  counter(offerId: string, amount: number, token: string): Promise<Offer> {
    return apiRequest({
      method: "POST",
      path: `/offers/${encodeURIComponent(offerId)}/counter`,
      token,
      json: { amount },
      schema: offerSchema,
    });
  }
}
