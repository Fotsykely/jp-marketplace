import type { PublicShop } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class GetPublicShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** `NotFoundError` si le slug est inconnu ou si la boutique est en pause. */
  execute(slug: string): Promise<PublicShop> {
    return this.shops.getPublic(slug);
  }
}
