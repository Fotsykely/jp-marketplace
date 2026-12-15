import { describe, expect, it } from "vitest";

import { createListingSchema, updateListingSchema } from "./listing-schema";

const SHOP_ID = "6f0c4c2e-9c1b-4d7e-8a53-2b9f3d1e7a10";

const content = {
  title: "Robe d'été",
  description: "Robe fleurie, portée deux fois, très bon état.",
  price: "12,5".replace(",", "."),
  brand: "",
  size: "M",
  condition: "Good",
  categoryId: "1",
};

describe("createListingSchema", () => {
  it("accepte une annonce avec sa boutique", () => {
    const result = createListingSchema.safeParse({ ...content, shopId: SHOP_ID });

    expect(result.success).toBe(true);
    expect(result.data?.shopId).toBe(SHOP_ID);
  });

  it("exige une boutique", () => {
    const result = createListingSchema.safeParse({ ...content, shopId: "" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ path: ["shopId"], message: "Choisis la boutique de cette annonce." });
  });

  it("refuse un identifiant de boutique qui n'en est pas un", () => {
    expect(createListingSchema.safeParse({ ...content, shopId: "pas-un-uuid" }).success).toBe(false);
  });
});

describe("updateListingSchema", () => {
  it("laisse l'article dans sa boutique quand le champ est vide", () => {
    const result = updateListingSchema.safeParse({ ...content, shopId: "" });

    expect(result.success).toBe(true);
    expect(result.data?.shopId).toBeUndefined();
  });

  it("transmet la boutique de destination quand on en choisit une", () => {
    const result = updateListingSchema.safeParse({ ...content, shopId: SHOP_ID });

    expect(result.data?.shopId).toBe(SHOP_ID);
  });

  it("refuse un identifiant invalide plutôt que de l'ignorer", () => {
    const result = updateListingSchema.safeParse({ ...content, shopId: "n'importe quoi" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["shopId"]);
  });

  it("garde les règles du contenu de l'annonce", () => {
    const result = updateListingSchema.safeParse({ ...content, title: "ab", shopId: "" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["title"]);
  });
});
