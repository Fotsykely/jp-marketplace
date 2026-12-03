import { describe, expect, it } from "vitest";

import type { FavoriteRepository } from "@/domain/favorites/favorite-repository";
import type { ItemSummary } from "@/domain/items/item";
import { ITEM_ID, itemSummary } from "@/tests/builders";
import { IsItemFavoritedUseCase } from "./is-item-favorited";

function repositoryPaging(all: ItemSummary[], pageSize: number, calls: number[]): FavoriteRepository {
  return {
    listMine: async ({ page = 1 }: { page?: number }) => {
      calls.push(page);
      const start = (page - 1) * pageSize;
      return { items: all.slice(start, start + pageSize), page, pageSize, totalCount: all.length };
    },
  } as unknown as FavoriteRepository;
}

describe("IsItemFavoritedUseCase", () => {
  it("renvoie true dès que l'article est trouvé, sans lire les pages suivantes", async () => {
    const calls: number[] = [];
    const all = [itemSummary({ id: ITEM_ID }), itemSummary({ id: "b" }), itemSummary({ id: "c" })];
    const useCase = new IsItemFavoritedUseCase(repositoryPaging(all, 2, calls));

    expect(await useCase.execute({ itemId: ITEM_ID, token: "jwt" })).toBe(true);
    expect(calls).toEqual([1]);
  });

  it("renvoie false après avoir parcouru tous mes favoris", async () => {
    const calls: number[] = [];
    const all = Array.from({ length: 5 }, (_, index) => itemSummary({ id: `autre-${index}` }));
    const useCase = new IsItemFavoritedUseCase(repositoryPaging(all, 2, calls));

    expect(await useCase.execute({ itemId: ITEM_ID, token: "jwt" })).toBe(false);
    expect(calls).toEqual([1, 2, 3]);
  });

  it("renvoie false quand je n'ai aucun favori", async () => {
    const calls: number[] = [];
    const useCase = new IsItemFavoritedUseCase(repositoryPaging([], 100, calls));

    expect(await useCase.execute({ itemId: ITEM_ID, token: "jwt" })).toBe(false);
    expect(calls).toEqual([1]);
  });
});
