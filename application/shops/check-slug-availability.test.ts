import { describe, expect, it } from "vitest";

import type { SlugAvailability } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { CheckSlugAvailabilityUseCase } from "./check-slug-availability";

function setup(answer: SlugAvailability = { available: true, reason: null, suggestion: null }) {
  const asked: string[] = [];
  const shops = {
    checkSlug: async (slug: string) => {
      asked.push(slug);
      return answer;
    },
  } as unknown as ShopRepository;
  return { asked, useCase: new CheckSlugAvailabilityUseCase(shops) };
}

describe("CheckSlugAvailabilityUseCase", () => {
  it("interroge l'API pour un slug bien formé, après l'avoir normalisé", async () => {
    const { asked, useCase } = setup();

    const result = await useCase.execute({ slug: "  Mialy " });

    expect(asked).toEqual(["mialy"]);
    expect(result.available).toBe(true);
  });

  it("relaie la réponse de l'API (slug pris, avec sa suggestion)", async () => {
    const { useCase } = setup({ available: false, reason: "Taken", suggestion: "mialy-2" });

    await expect(useCase.execute({ slug: "mialy" })).resolves.toEqual({
      available: false,
      reason: "Taken",
      suggestion: "mialy-2",
    });
  });

  it.each(["", "ab", "mia ly", "-mialy"])("refuse %j sans appeler l'API (mal formé)", async (slug) => {
    const { asked, useCase } = setup();

    const result = await useCase.execute({ slug });

    expect(result).toEqual({ available: false, reason: "Invalid", suggestion: null });
    expect(asked).toHaveLength(0);
  });

  it("refuse un mot réservé sans appeler l'API, même écrit en majuscules", async () => {
    const { asked, useCase } = setup();

    const result = await useCase.execute({ slug: "Admin" });

    expect(result).toEqual({ available: false, reason: "Reserved", suggestion: null });
    expect(asked).toHaveLength(0);
  });
});
