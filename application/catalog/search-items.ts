import type { ItemFilters, ItemSummary } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class SearchItemsUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(filters: ItemFilters): Promise<Paged<ItemSummary>> {
    const q = filters.q?.trim();
    const { minPrice, maxPrice } = filters;
    const priceRangeIsInverted = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice;

    return this.items.search({
      ...filters,
      q: q ? q : undefined,
      // Une fourchette inversée ne renverrait rien : on la remet dans l'ordre.
      minPrice: priceRangeIsInverted ? maxPrice : minPrice,
      maxPrice: priceRangeIsInverted ? minPrice : maxPrice,
      page: normalizePage(filters.page),
      pageSize: normalizePageSize(filters.pageSize),
    });
  }
}
