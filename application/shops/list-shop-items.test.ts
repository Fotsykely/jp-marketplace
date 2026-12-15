import { describe, expect, it } from "vitest";

import type { PageRequest } from "@/domain/shared/pagination";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { SHOP_ID } from "@/tests/builders";
import { ListShopItemsUseCase } from "./list-shop-items";

function setup() {
  const calls: { shopId: string; request: PageRequest; token: string }[] = [];
  const shops = {
    listItems: async (shopId: string, request: PageRequest, token: string) => {
      calls.push({ shopId, request, token });
      return { items: [], page: request.page ?? 1, pageSize: request.pageSize ?? 20, totalCount: 0 };
    },
  } as unknown as ShopRepository;
  return { calls, useCase: new ListShopItemsUseCase(shops) };
}

describe("ListShopItemsUseCase", () => {
  it("ramène une page absente ou invalide à la page 1 et applique la taille par défaut", async () => {
    const { calls, useCase } = setup();

    await useCase.execute({ shopId: SHOP_ID, page: -3, token: "jwt" });
    await useCase.execute({ shopId: SHOP_ID, token: "jwt" });

    expect(calls.map((c) => c.request)).toEqual([
      { page: 1, pageSize: 20 },
      { page: 1, pageSize: 20 },
    ]);
  });

  it("plafonne la taille de page à 100 et transmet l'id de la boutique et le jeton", async () => {
    const { calls, useCase } = setup();

    await useCase.execute({ shopId: SHOP_ID, page: 2, pageSize: 5000, token: "jwt" });

    expect(calls).toEqual([{ shopId: SHOP_ID, request: { page: 2, pageSize: 100 }, token: "jwt" }]);
  });
});
