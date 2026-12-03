import { describe, expect, it } from "vitest";

import { formatPrice } from "./format";

/** Intl insère des espaces insécables (U+00A0, U+202F) : on les normalise pour comparer. */
const plain = (text: string) => text.replace(/[  ]/g, " ");

describe("formatPrice", () => {
  it("n'affiche pas de décimales pour un montant entier", () => {
    expect(plain(formatPrice(45, "EUR"))).toBe("45 €");
    expect(plain(formatPrice(45000, "EUR"))).toBe("45 000 €");
  });

  it("affiche deux décimales quand il y a des centimes", () => {
    expect(plain(formatPrice(12.5, "EUR"))).toBe("12,50 €");
  });
});
