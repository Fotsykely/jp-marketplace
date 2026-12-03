import type { FavoriteRepository } from "@/domain/favorites/favorite-repository";

export class ToggleFavoriteUseCase {
  constructor(private readonly favorites: FavoriteRepository) {}

  /** `favorite: true` ajoute aux favoris, `false` retire. Les deux appels sont idempotents côté API. */
  execute(input: { itemId: string; favorite: boolean; token: string }): Promise<void> {
    return input.favorite
      ? this.favorites.add(input.itemId, input.token)
      : this.favorites.remove(input.itemId, input.token);
  }
}
