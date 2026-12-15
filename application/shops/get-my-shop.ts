import { NotFoundError } from "@/domain/shared/errors";
import type { Shop } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class GetMyShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /**
   * L'API n'a pas de lecture « une boutique à moi par id » : on cherche dans mes boutiques.
   * Une boutique inconnue et celle d'un autre compte donnent la même réponse, pour ne rien révéler.
   */
  async execute(input: { shopId: string; token: string }): Promise<Shop> {
    const { shops } = await this.shops.listMine(input.token);
    const shop = shops.find((candidate) => candidate.id === input.shopId);
    if (!shop) throw new NotFoundError("Boutique introuvable.");
    return shop;
  }
}
