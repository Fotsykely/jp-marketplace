import type { FavoriteRepository } from "@/domain/favorites/favorite-repository";
import type { ItemSummary } from "@/domain/items/item";
import { normalizePage, normalizePageSize, type Paged } from "@/domain/shared/pagination";

export class ListMyFavoritesUseCase {
  constructor(private readonly favorites: FavoriteRepository) {}

  execute(input: { page?: number; pageSize?: number; token: string }): Promise<Paged<ItemSummary>> {
    return this.favorites.listMine(
      { page: normalizePage(input.page), pageSize: normalizePageSize(input.pageSize) },
      input.token,
    );
  }
}
