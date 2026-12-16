import "server-only";

import { z } from "zod";

import type { ItemChanges, ItemDetail, ItemFilters, ItemPhoto, ItemSummary, NewItemDraft } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";
import type { Paged } from "@/domain/shared/pagination";
import { apiRequest } from "./api-client";
import { itemDetailSchema, itemPhotoSchema, itemSummarySchema, pagedSchema } from "./schemas";

export class HttpItemRepository implements ItemRepository {
  search(filters: ItemFilters): Promise<Paged<ItemSummary>> {
    return apiRequest({
      path: "/items",
      query: {
        q: filters.q,
        categoryId: filters.categoryId,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        condition: filters.condition,
        sellerId: filters.sellerId,
        shopId: filters.shopId,
        sort: filters.sort,
        page: filters.page,
        pageSize: filters.pageSize,
      },
      schema: pagedSchema(itemSummarySchema),
    });
  }

  getById(id: string): Promise<ItemDetail> {
    return apiRequest({ path: `/items/${encodeURIComponent(id)}`, schema: itemDetailSchema });
  }

  listPhotos(id: string): Promise<ItemPhoto[]> {
    return apiRequest({
      path: `/items/${encodeURIComponent(id)}/photos`,
      schema: z.array(itemPhotoSchema),
    });
  }

  create(draft: NewItemDraft, photoUrls: string[], token: string): Promise<ItemDetail> {
    return apiRequest({
      method: "POST",
      path: "/items",
      token,
      json: { ...draft, photoUrls },
      schema: itemDetailSchema,
    });
  }

  update(id: string, changes: ItemChanges, token: string): Promise<void> {
    return apiRequest({ method: "PUT", path: `/items/${encodeURIComponent(id)}`, token, json: changes });
  }

  delete(id: string, token: string): Promise<void> {
    return apiRequest({ method: "DELETE", path: `/items/${encodeURIComponent(id)}`, token });
  }

  addPhoto(id: string, file: Blob, fileName: string, token: string): Promise<ItemPhoto> {
    const formData = new FormData();
    formData.append("file", file, fileName);
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(id)}/photos`,
      token,
      formData,
      schema: itemPhotoSchema,
    });
  }

  deletePhoto(id: string, photoId: number, token: string): Promise<void> {
    return apiRequest({
      method: "DELETE",
      path: `/items/${encodeURIComponent(id)}/photos/${photoId}`,
      token,
    });
  }

  markSold(id: string, token: string): Promise<void> {
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(id)}/mark-sold`,
      token,
    });
  }

  cancelReservation(id: string, token: string): Promise<void> {
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(id)}/cancel-reservation`,
      token,
    });
  }
}
