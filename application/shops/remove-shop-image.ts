import type { ShopImageKind } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class RemoveShopImageUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { shopId: string; kind: ShopImageKind; token: string }): Promise<void> {
    return this.shops.removeImage(input.shopId, input.kind, input.token);
  }
}
