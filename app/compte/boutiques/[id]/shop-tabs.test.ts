import { describe, expect, it } from "vitest";

import { parseShopPage, parseShopTab, shopTabHref } from "./shop-tabs";

describe("parseShopTab", () => {
  it("reconnaît un onglet connu", () => {
    expect(parseShopTab("infos")).toBe("infos");
    expect(parseShopTab("articles")).toBe("articles");
    expect(parseShopTab("reglages")).toBe("reglages");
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
    expect(parseShopTab(["articles", "infos"])).toBe("articles");
    expect(parseShopTab(["autre", "articles"])).toBe("infos");
  });
});

describe("parseShopPage", () => {
  it("lit un numéro de page", () => {
    expect(parseShopPage("3")).toBe(3);
  });

  it("revient à la page 1 quand le paramètre manque ou n'est pas un entier positif", () => {
    expect(parseShopPage(undefined)).toBe(1);
    expect(parseShopPage("")).toBe(1);
    expect(parseShopPage("abc")).toBe(1);
    expect(parseShopPage("0")).toBe(1);
    expect(parseShopPage("-2")).toBe(1);
    expect(parseShopPage("2.5")).toBe(1);
  });

  it("plafonne un nombre démesuré, que l'API refuserait", () => {
    expect(parseShopPage("99999999999999999999")).toBe(10_000);
  });

  it("prend la première valeur quand le paramètre est répété", () => {
    expect(parseShopPage(["2", "5"])).toBe(2);
  });
});

describe("shopTabHref", () => {
  it("garde l'adresse courte pour l'onglet par défaut", () => {
    expect(shopTabHref("abc", "infos")).toBe("/compte/boutiques/abc");
  });

  it("ajoute l'onglet, puis la page à partir de la deuxième", () => {
    expect(shopTabHref("abc", "articles")).toBe("/compte/boutiques/abc?onglet=articles");
    expect(shopTabHref("abc", "articles", 1)).toBe("/compte/boutiques/abc?onglet=articles");
    expect(shopTabHref("abc", "articles", 3)).toBe("/compte/boutiques/abc?onglet=articles&page=3");
  });

  it("construit l'adresse de l'onglet Réglages", () => {
    expect(shopTabHref("abc", "reglages")).toBe("/compte/boutiques/abc?onglet=reglages");
  });
});
