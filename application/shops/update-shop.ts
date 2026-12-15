import type { Shop, ShopDraft } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class UpdateShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { shopId: string; draft: ShopDraft; token: string }): Promise<Shop> {
    return this.shops.update(input.shopId, input.draft, input.token);
  }
}
