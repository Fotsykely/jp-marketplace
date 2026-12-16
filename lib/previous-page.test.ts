import { describe, expect, it } from "vitest";

import { isReturnablePage } from "./previous-page";

const SELL = "https://jp.test/vendre?boutique=1";

describe("isReturnablePage", () => {
  it("accepte une autre page du site", () => {
    expect(isReturnablePage("https://jp.test/b/kandm", SELL)).toBe(true);
    expect(isReturnablePage("https://jp.test/compte/boutiques/1?onglet=articles", SELL)).toBe(true);
    expect(isReturnablePage("https://jp.test/", SELL)).toBe(true);
  });

  it("refuse une page inconnue, illisible ou d'un autre site", () => {
    expect(isReturnablePage(null, SELL)).toBe(false);
    expect(isReturnablePage("pas une adresse", SELL)).toBe(false);
    expect(isReturnablePage("https://ailleurs.test/b/kandm", SELL)).toBe(false);
  });

  it("refuse la même page et les étapes qui y mènent", () => {
    expect(isReturnablePage("https://jp.test/vendre", SELL)).toBe(false);
    expect(isReturnablePage("https://jp.test/connexion?next=%2Fvendre", SELL)).toBe(false);
    expect(isReturnablePage("https://jp.test/compte/boutiques/nouvelle?pour=vendre", SELL)).toBe(false);
  });
});
