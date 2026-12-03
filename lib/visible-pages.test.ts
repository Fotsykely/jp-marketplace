import { describe, expect, it } from "vitest";

import { visiblePages } from "./visible-pages";

describe("visiblePages", () => {
  it("affiche toutes les pages quand il y en a peu", () => {
    expect(visiblePages(2, 3)).toEqual([1, 2, 3]);
  });

  it("insère des « … » entre les groupes de pages", () => {
    expect(visiblePages(10, 20)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
  });

  it("n'insère pas de trou quand les pages se touchent", () => {
    expect(visiblePages(2, 10)).toEqual([1, 2, 3, "gap", 10]);
    expect(visiblePages(9, 10)).toEqual([1, "gap", 8, 9, 10]);
  });

  it("gère une page unique", () => {
    expect(visiblePages(1, 1)).toEqual([1]);
  });
});
