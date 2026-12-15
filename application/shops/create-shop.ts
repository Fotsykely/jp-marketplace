import type { Shop, ShopDraft } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class CreateShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** L'API fait foi pour la limite par compte (409) et pour l'unicité du slug (409). */
  execute(input: { draft: ShopDraft; token: string }): Promise<Shop> {
    return this.shops.create(input.draft, input.token);
  }
}
