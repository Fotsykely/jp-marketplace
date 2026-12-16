import { describe, expect, it } from "vitest";

import { offer } from "@/tests/builders";
import { isReservedForBuyer, isWaitingForMyAnswer, responderId } from "./offer";
import { validateCounterAmount } from "./offer-rules";

describe("responderId / isWaitingForMyAnswer", () => {
  const fromBuyer = offer({ proposedBy: "Buyer", sellerId: "seller", buyerId: "buyer" });
  const fromSeller = offer({ proposedBy: "Seller", sellerId: "seller", buyerId: "buyer" });

  it("c'est à l'autre partie que celle qui a proposé de répondre", () => {
    expect(responderId(fromBuyer)).toBe("seller");
    expect(responderId(fromSeller)).toBe("buyer");
  });

  it("n'attend que ma réponse : offre en attente, et pas la mienne", () => {
    expect(isWaitingForMyAnswer(fromBuyer, "seller")).toBe(true);
    expect(isWaitingForMyAnswer(fromBuyer, "buyer")).toBe(false);
    expect(isWaitingForMyAnswer(fromSeller, "buyer")).toBe(true);
    expect(isWaitingForMyAnswer({ ...fromBuyer, status: "Declined" }, "seller")).toBe(false);
    expect(isWaitingForMyAnswer(fromBuyer, null)).toBe(false);
  });
});

describe("isReservedForBuyer", () => {
  it("exige une offre acceptée ET un article encore réservé", () => {
    expect(isReservedForBuyer({ status: "Accepted", itemStatus: "Reserved" })).toBe(true);
    expect(isReservedForBuyer({ status: "Accepted", itemStatus: "Sold" })).toBe(false);
    expect(isReservedForBuyer({ status: "Accepted", itemStatus: "Available" })).toBe(false);
    expect(isReservedForBuyer({ status: "Pending", itemStatus: "Reserved" })).toBe(false);
  });
});

describe("validateCounterAmount", () => {
  it("le vendeur monte depuis l'offre de l'acheteur, sans atteindre le prix", () => {
    const context = { by: "Seller", price: 50, otherAmount: 35 } as const;

    expect(validateCounterAmount(45, context)).toBeNull();
    expect(validateCounterAmount(35, context)).toMatch(/supérieure à l'offre/);
    expect(validateCounterAmount(30, context)).toMatch(/supérieure à l'offre/);
    expect(validateCounterAmount(50, context)).toMatch(/inférieur au prix/);
  });

  it("l'acheteur descend depuis la contre-offre du vendeur", () => {
    const context = { by: "Buyer", price: 50, otherAmount: 45 } as const;

    expect(validateCounterAmount(40, context)).toBeNull();
    expect(validateCounterAmount(45, context)).toMatch(/inférieure à la contre-offre/);
    expect(validateCounterAmount(48, context)).toMatch(/inférieure à la contre-offre/);
  });

  it("refuse un montant nul, négatif ou illisible", () => {
    const context = { by: "Seller", price: 50, otherAmount: 35 } as const;

    expect(validateCounterAmount(0, context)).toMatch(/supérieur à 0/);
    expect(validateCounterAmount(-5, context)).toMatch(/supérieur à 0/);
    expect(validateCounterAmount(Number.NaN, context)).toMatch(/supérieur à 0/);
  });
});
