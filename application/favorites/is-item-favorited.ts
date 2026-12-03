import type { FavoriteRepository } from "@/domain/favorites/favorite-repository";
import { MAX_PAGE_SIZE } from "@/domain/shared/pagination";

/** L'API n'expose pas « cet article est-il dans mes favoris ? » : on parcourt la liste (bornée). */
const MAX_PAGES_SCANNED = 10;

export class IsItemFavoritedUseCase {
  constructor(private readonly favorites: FavoriteRepository) {}

  async execute(input: { itemId: string; token: string }): Promise<boolean> {
    for (let page = 1; page <= MAX_PAGES_SCANNED; page += 1) {
      const result = await this.favorites.listMine({ page, pageSize: MAX_PAGE_SIZE }, input.token);
      if (result.items.some((item) => item.id === input.itemId)) return true;
      if (page * result.pageSize >= result.totalCount) return false;
    }
    return false;
  }
}
