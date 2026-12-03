import { describe, expect, it } from "vitest";

import type { ItemFilters } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";
import { SearchItemsUseCase } from "./search-items";

function repositoryRecording(received: ItemFilters[]): ItemRepository {
  return {
    search: async (filters: ItemFilters) => {
      received.push(filters);
      return { items: [], page: filters.page ?? 1, pageSize: filters.pageSize ?? 20, totalCount: 0 };
    },
  } as unknown as ItemRepository;
}

describe("SearchItemsUseCase", () => {
  it("normalise la page, la taille de page et le texte de recherche", async () => {
    const received: ItemFilters[] = [];
    const useCase = new SearchItemsUseCase(repositoryRecording(received));

    await useCase.execute({ q: "  robe  ", page: -2, pageSize: 1000 });

    expect(received[0]).toMatchObject({ q: "robe", page: 1, pageSize: 100 });
  });

  it("abandonne une recherche vide", async () => {
    const received: ItemFilters[] = [];
    await new SearchItemsUseCase(repositoryRecording(received)).execute({ q: "   " });

    expect(received[0]?.q).toBeUndefined();
  });

  it("remet dans l'ordre une fourchette de prix inversée", async () => {
    const received: ItemFilters[] = [];
    await new SearchItemsUseCase(repositoryRecording(received)).execute({ minPrice: 100, maxPrice: 20 });

    expect(received[0]).toMatchObject({ minPrice: 20, maxPrice: 100 });
  });

  it("laisse intacte une fourchette cohérente ou partielle", async () => {
    const received: ItemFilters[] = [];
    const useCase = new SearchItemsUseCase(repositoryRecording(received));

    await useCase.execute({ minPrice: 10, maxPrice: 50 });
    await useCase.execute({ minPrice: 10 });

    expect(received[0]).toMatchObject({ minPrice: 10, maxPrice: 50 });
    expect(received[1]).toMatchObject({ minPrice: 10, maxPrice: undefined });
  });
});
