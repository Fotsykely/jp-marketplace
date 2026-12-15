import type { ShopRepository } from "@/domain/shops/shop-repository";

export class PauseShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { shopId: string; token: string }): Promise<void> {
    return this.shops.pause(input.shopId, input.token);
  }
}
