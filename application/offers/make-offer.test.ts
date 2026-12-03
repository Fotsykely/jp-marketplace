import { describe, expect, it } from "vitest";

import type { ItemRepository } from "@/domain/items/item-repository";
import type { OfferRepository } from "@/domain/offers/offer-repository";
import { ValidationError } from "@/domain/shared/errors";
import { ITEM_ID, itemDetail, offer } from "@/tests/builders";
import { MakeOfferUseCase } from "./make-offer";

function setup(price: number) {
  const made: Array<{ itemId: string; amount: number; token: string }> = [];
  const offers = {
    make: async (itemId: string, amount: number, token: string) => {
      made.push({ itemId, amount, token });
      return offer({ itemId, amount });
    },
  } as unknown as OfferRepository;
  const items = { getById: async () => itemDetail({ price }) } as unknown as ItemRepository;
  return { made, useCase: new MakeOfferUseCase(offers, items) };
}

describe("MakeOfferUseCase", () => {
  it("transmet à l'API une offre inférieure au prix", async () => {
    const { made, useCase } = setup(45);

    const result = await useCase.execute({ itemId: ITEM_ID, amount: 40, token: "jwt" });

    expect(made).toEqual([{ itemId: ITEM_ID, amount: 40, token: "jwt" }]);
    expect(result.amount).toBe(40);
  });

  it("refuse une offre égale au prix, sans appeler l'API, avec l'erreur sur le champ amount", async () => {
    const { made, useCase } = setup(45);

    const error = await useCase.execute({ itemId: ITEM_ID, amount: 45, token: "jwt" }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors.amount).toHaveLength(1);
    expect(made).toHaveLength(0);
  });

  it("refuse une offre nulle ou négative", async () => {
    const { made, useCase } = setup(45);

    await expect(useCase.execute({ itemId: ITEM_ID, amount: 0, token: "jwt" })).rejects.toBeInstanceOf(ValidationError);
    await expect(useCase.execute({ itemId: ITEM_ID, amount: -1, token: "jwt" })).rejects.toBeInstanceOf(ValidationError);
    expect(made).toHaveLength(0);
  });
});
