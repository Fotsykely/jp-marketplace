import type { ShopRepository } from "@/domain/shops/shop-repository";

export class ResumeShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { shopId: string; token: string }): Promise<void> {
    return this.shops.resume(input.shopId, input.token);
  }
}
