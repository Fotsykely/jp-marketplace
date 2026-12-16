import { describe, expect, it } from "vitest";

import type { OfferRepository } from "@/domain/offers/offer-repository";
import { ValidationError } from "@/domain/shared/errors";
import { offer } from "@/tests/builders";
import { CounterOfferUseCase } from "./counter-offer";

function setup() {
  const sent: Array<{ offerId: string; amount: number; token: string }> = [];
  const offers = {
    counter: async (offerId: string, amount: number, token: string) => {
      sent.push({ offerId, amount, token });
      return offer({ amount, proposedBy: "Seller" });
    },
  } as unknown as OfferRepository;
  return { sent, useCase: new CounterOfferUseCase(offers) };
}

const context = { by: "Seller", price: 50, otherAmount: 35 } as const;

describe("CounterOfferUseCase", () => {
  it("transmet un prix qui se rapproche", async () => {
    const { sent, useCase } = setup();

    await useCase.execute({ offerId: "o1", amount: 45, context, token: "jwt" });

    expect(sent).toEqual([{ offerId: "o1", amount: 45, token: "jwt" }]);
  });

  it("refuse tout de suite un prix qui s'éloigne, avec l'erreur sur le champ amount", async () => {
    const { sent, useCase } = setup();

    const error = await useCase.execute({ offerId: "o1", amount: 30, context, token: "jwt" }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors.amount).toHaveLength(1);
    expect(sent).toHaveLength(0);
  });
});
