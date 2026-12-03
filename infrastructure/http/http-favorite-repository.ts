import "server-only";

import type { FavoriteRepository } from "@/domain/favorites/favorite-repository";
import type { ItemSummary } from "@/domain/items/item";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import { apiRequest } from "./api-client";
import { itemSummarySchema, pagedSchema } from "./schemas";

export class HttpFavoriteRepository implements FavoriteRepository {
  add(itemId: string, token: string): Promise<void> {
    return apiRequest({ method: "POST", path: `/items/${encodeURIComponent(itemId)}/favorite`, token });
  }

  remove(itemId: string, token: string): Promise<void> {
    return apiRequest({ method: "DELETE", path: `/items/${encodeURIComponent(itemId)}/favorite`, token });
  }

  listMine(request: PageRequest, token: string): Promise<Paged<ItemSummary>> {
    return apiRequest({
      path: "/users/me/favorites",
      token,
      query: { page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(itemSummarySchema),
    });
  }
}
