import type { MyShops } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class ListMyShopsUseCase {
  constructor(private readonly shops: ShopRepository) {}

  execute(input: { token: string }): Promise<MyShops> {
    return this.shops.listMine(input.token);
  }
}
