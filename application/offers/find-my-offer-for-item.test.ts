import { describe, expect, it } from "vitest";

import type { OfferRepository } from "@/domain/offers/offer-repository";
import type { Offer } from "@/domain/offers/offer";
import { ITEM_ID, offer } from "@/tests/builders";
import { FindMyOfferForItemUseCase, pickMostRelevantOffer } from "./find-my-offer-for-item";

function repositoryPaging(allOffers: Offer[], pageSize: number, calls: number[]): OfferRepository {
  return {
    listMine: async ({ page = 1 }: { page?: number }) => {
      calls.push(page);
      const start = (page - 1) * pageSize;
      return { items: allOffers.slice(start, start + pageSize), page, pageSize, totalCount: allOffers.length };
    },
  } as unknown as OfferRepository;
}

describe("pickMostRelevantOffer", () => {
  it("préfère l'offre acceptée, puis celle en attente, puis la plus récente", () => {
    const declined = offer({ id: "a", status: "Declined", createdAt: "2026-01-05T00:00:00Z" });
    const pending = offer({ id: "b", status: "Pending", createdAt: "2026-01-03T00:00:00Z" });
    const accepted = offer({ id: "c", status: "Accepted", createdAt: "2026-01-01T00:00:00Z" });

    expect(pickMostRelevantOffer([declined, pending, accepted])?.id).toBe("c");
    expect(pickMostRelevantOffer([declined, pending])?.id).toBe("b");
    expect(
      pickMostRelevantOffer([
        offer({ id: "old", status: "Declined", createdAt: "2026-01-01T00:00:00Z" }),
        offer({ id: "new", status: "Declined", createdAt: "2026-02-01T00:00:00Z" }),
      ])?.id,
    ).toBe("new");
  });

  it("renvoie null sans offre", () => {
    expect(pickMostRelevantOffer([])).toBeNull();
  });
});

describe("FindMyOfferForItemUseCase", () => {
  it("renvoie null quand je n'ai aucune offre sur cet article", async () => {
    const calls: number[] = [];
    const useCase = new FindMyOfferForItemUseCase(
      repositoryPaging([offer({ id: "x", itemId: "autre-article" })], 100, calls),
    );

    expect(await useCase.execute({ itemId: ITEM_ID, token: "jwt" })).toBeNull();
  });

  it("parcourt toutes les pages pour retrouver mon offre", async () => {
    const calls: number[] = [];
    const others = Array.from({ length: 5 }, (_, index) => offer({ id: `o${index}`, itemId: `autre-${index}` }));
    const mine = offer({ id: "mine", status: "Accepted" });
    const useCase = new FindMyOfferForItemUseCase(repositoryPaging([...others, mine], 2, calls));

    const result = await useCase.execute({ itemId: ITEM_ID, token: "jwt" });

    expect(result?.id).toBe("mine");
    expect(calls).toEqual([1, 2, 3]);
  });
});
