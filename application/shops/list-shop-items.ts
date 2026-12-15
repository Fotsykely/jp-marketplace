import type { ItemSummary } from "@/domain/items/item";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class ListShopItemsUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** Vue du propriétaire : tous les statuts, même quand la boutique est en pause. */
  execute(input: { shopId: string; page?: number; pageSize?: number; token: string }): Promise<Paged<ItemSummary>> {
    return this.shops.listItems(
      input.shopId,
      { page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
