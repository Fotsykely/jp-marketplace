import { describe, expect, it } from "vitest";

import { NotFoundError } from "@/domain/shared/errors";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { myShops, shop } from "@/tests/builders";
import { GetMyShopUseCase } from "./get-my-shop";

const OTHER_ID = "66666666-6666-4666-8666-666666666666";

function setup() {
  const mine = myShops({
    shops: [shop(), shop({ id: OTHER_ID, slug: "alice-vintage", status: "Paused" })],
    used: 2,
  });
  let receivedToken = "";
  const shops = {
    listMine: async (token: string) => {
      receivedToken = token;
      return mine;
    },
  } as unknown as ShopRepository;
  return { mine, token: () => receivedToken, useCase: new GetMyShopUseCase(shops) };
}

describe("GetMyShopUseCase", () => {
  it("trouve une boutique du compte par son id, y compris en pause", async () => {
    const { useCase, token } = setup();

    const found = await useCase.execute({ shopId: OTHER_ID, token: "jwt" });

    expect(found.slug).toBe("alice-vintage");
    expect(found.status).toBe("Paused");
    expect(token()).toBe("jwt");
  });

  it("répond NotFoundError pour une boutique qui n'est pas dans le compte (inconnue ou à un autre)", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ shopId: "77777777-7777-4777-8777-777777777777", token: "jwt" }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
