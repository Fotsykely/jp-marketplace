import type { ShopRepository } from "@/domain/shops/shop-repository";

export class DeleteShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** `ConflictError` si la boutique a des articles réservés, vendus ou payés : le message propose la pause. */
  execute(input: { shopId: string; token: string }): Promise<void> {
    return this.shops.delete(input.shopId, input.token);
  }
}
