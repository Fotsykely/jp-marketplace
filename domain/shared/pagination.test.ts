import { describe, expect, it } from "vitest";

import { DEFAULT_PAGE_SIZE, MAX_PAGE, MAX_PAGE_SIZE, normalizePage, normalizePageSize, totalPages } from "./pagination";

describe("totalPages", () => {
  it("arrondit à la page supérieure et vaut au moins 1", () => {
    expect(totalPages({ totalCount: 0, pageSize: 20 })).toBe(1);
    expect(totalPages({ totalCount: 20, pageSize: 20 })).toBe(1);
    expect(totalPages({ totalCount: 21, pageSize: 20 })).toBe(2);
  });
});

describe("normalizePage", () => {
  it("ramène toute valeur douteuse à 1", () => {
    expect(normalizePage(undefined)).toBe(1);
    expect(normalizePage(0)).toBe(1);
    expect(normalizePage(-3)).toBe(1);
    expect(normalizePage(2.5)).toBe(1);
    expect(normalizePage(Number.NaN)).toBe(1);
    expect(normalizePage(4)).toBe(4);
  });

  it("plafonne un numéro démesuré, que l'API refuserait", () => {
    expect(normalizePage(1e20)).toBe(MAX_PAGE);
    expect(normalizePage(MAX_PAGE + 1)).toBe(MAX_PAGE);
    expect(normalizePage(MAX_PAGE)).toBe(MAX_PAGE);
  });
});

describe("normalizePageSize", () => {
  it("applique la valeur par défaut et le plafond de l'API", () => {
    expect(normalizePageSize(undefined)).toBe(DEFAULT_PAGE_SIZE);
    expect(normalizePageSize(0)).toBe(DEFAULT_PAGE_SIZE);
    expect(normalizePageSize(500)).toBe(MAX_PAGE_SIZE);
    expect(normalizePageSize(24)).toBe(24);
  });
});
