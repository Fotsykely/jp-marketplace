import { describe, expect, it } from "vitest";

import { parseShopTab, shopTabHref } from "./shop-tabs";

describe("parseShopTab", () => {
  it("reconnaît un onglet connu", () => {
    expect(parseShopTab("infos")).toBe("infos");
  });

  it("retombe sur l'onglet par défaut quand le paramètre manque", () => {
    expect(parseShopTab(undefined)).toBe("infos");
  });

  it("retombe sur l'onglet par défaut pour une valeur inconnue ou hostile", () => {
    expect(parseShopTab("nimportequoi")).toBe("infos");
    expect(parseShopTab("")).toBe("infos");
    expect(parseShopTab("INFOS")).toBe("infos");
    expect(parseShopTab("__proto__")).toBe("infos");
  });

  it("prend la première valeur quand le paramètre est répété", () => {
    expect(parseShopTab(["infos", "autre"])).toBe("infos");
    expect(parseShopTab(["autre", "infos"])).toBe("infos");
  });
});

describe("shopTabHref", () => {
  it("garde l'adresse courte pour l'onglet par défaut", () => {
    expect(shopTabHref("abc", "infos")).toBe("/compte/boutiques/abc");
  });
});
