import { describe, expect, it } from "vitest";

import { formatPrice, formatTimeLeft } from "./format";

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

describe("formatTimeLeft", () => {
  it("écrit heures et minutes, sans minute superflue", () => {
    expect(formatTimeLeft({ expired: false, hours: 47, minutes: 5 })).toBe("47 h 05");
    expect(formatTimeLeft({ expired: false, hours: 2, minutes: 0 })).toBe("2 h");
    expect(formatTimeLeft({ expired: false, hours: 0, minutes: 12 })).toBe("12 min");
  });

  it("dit que le délai est dépassé", () => {
    expect(formatTimeLeft({ expired: true, hours: 0, minutes: 0 })).toBe("délai dépassé");
  });
});
