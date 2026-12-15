import "server-only";

import type { ItemSummary } from "@/domain/items/item";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import type {
  MyShops,
  PublicShop,
  Shop,
  ShopDraft,
  ShopImageKind,
  ShopListEntry,
  SlugAvailability,
} from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { apiRequest } from "./api-client";
import {
  itemSummarySchema,
  myShopsSchema,
  pagedSchema,
  publicShopSchema,
  shopImageSchema,
  shopListEntrySchema,
  shopSchema,
  slugAvailabilitySchema,
} from "./schemas";

const shopPath = (shopId: string) => `/shops/${encodeURIComponent(shopId)}`;

export class HttpShopRepository implements ShopRepository {
  getPublic(slug: string): Promise<PublicShop> {
    return apiRequest({ path: `/shops/${encodeURIComponent(slug)}`, schema: publicShopSchema });
  }

  listPublic(request: PageRequest): Promise<Paged<ShopListEntry>> {
    return apiRequest({
      path: "/shops",
      query: { page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(shopListEntrySchema),
    });
  }

  checkSlug(slug: string): Promise<SlugAvailability> {
    return apiRequest({ path: "/shops/slug-available", query: { slug }, schema: slugAvailabilitySchema });
  }

  listMine(token: string): Promise<MyShops> {
    return apiRequest({ path: "/users/me/shops", token, schema: myShopsSchema });
  }

  create(draft: ShopDraft, token: string): Promise<Shop> {
    return apiRequest({ method: "POST", path: "/shops", token, json: draft, schema: shopSchema });
  }

  update(shopId: string, draft: ShopDraft, token: string): Promise<Shop> {
    return apiRequest({ method: "PUT", path: shopPath(shopId), token, json: draft, schema: shopSchema });
  }

  pause(shopId: string, token: string): Promise<void> {
    return apiRequest({ method: "POST", path: `${shopPath(shopId)}/pause`, token });
  }

  resume(shopId: string, token: string): Promise<void> {
    return apiRequest({ method: "POST", path: `${shopPath(shopId)}/resume`, token });
  }

  delete(shopId: string, token: string): Promise<void> {
    return apiRequest({ method: "DELETE", path: shopPath(shopId), token });
  }

  listItems(shopId: string, request: PageRequest, token: string): Promise<Paged<ItemSummary>> {
    return apiRequest({
      path: `${shopPath(shopId)}/items`,
      token,
      query: { page: request.page, pageSize: request.pageSize },
      schema: pagedSchema(itemSummarySchema),
    });
  }

  async setImage(
    shopId: string,
    kind: ShopImageKind,
    file: Blob,
    fileName: string,
    token: string,
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", file, fileName);
    const image = await apiRequest({
      method: "POST",
      path: `${shopPath(shopId)}/${kind}`,
      token,
      formData,
      schema: shopImageSchema,
    });
    return image.url;
  }

  removeImage(shopId: string, kind: ShopImageKind, token: string): Promise<void> {
    return apiRequest({ method: "DELETE", path: `${shopPath(shopId)}/${kind}`, token });
  }
}
