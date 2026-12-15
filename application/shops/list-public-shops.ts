import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";
import type { ShopListEntry } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class ListPublicShopsUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { page?: number; pageSize?: number } = {}): Promise<Paged<ShopListEntry>> {
    return this.shops.listPublic({
      page: normalizePage(input.page),
      pageSize: normalizePageSize(input.pageSize),
    });
  }
}
