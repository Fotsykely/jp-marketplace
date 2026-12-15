import { describe, expect, it } from "vitest";

import { parseStorefrontQuery, storefrontHref } from "./search-params";

describe("parseStorefrontQuery", () => {
  it("lit la recherche et la page", () => {
    expect(parseStorefrontQuery({ q: "robe", page: "2" })).toEqual({ q: "robe", page: 2 });
  });

  it("ignore ce qui n'est pas valide, sans jamais échouer", () => {
    expect(parseStorefrontQuery({})).toEqual({ q: undefined, page: 1 });
    expect(parseStorefrontQuery({ q: "   ", page: "abc" })).toEqual({ q: undefined, page: 1 });
    expect(parseStorefrontQuery({ page: "-4" })).toEqual({ q: undefined, page: 1 });
  });

  it("ignore les filtres du catalogue, qui n'ont pas de sens ici", () => {
    expect(parseStorefrontQuery({ categorie: "femmes", prix_min: "5", etat: "Good" })).toEqual({
      q: undefined,
      page: 1,
    });
  });

  it("plafonne une page démesurée", () => {
    expect(parseStorefrontQuery({ page: "99999999999999999999" }).page).toBe(10_000);
  });
});

describe("storefrontHref", () => {
  it("garde l'adresse courte sans recherche ni page", () => {
    expect(storefrontHref("mialy", { page: 1 })).toBe("/b/mialy");
  });

  it("ajoute la recherche, puis la page à partir de la deuxième", () => {
    expect(storefrontHref("mialy", { q: "robe", page: 1 })).toBe("/b/mialy?q=robe");
    expect(storefrontHref("mialy", { q: "robe", page: 3 })).toBe("/b/mialy?q=robe&page=3");
  });

  it("encode la recherche", () => {
    expect(storefrontHref("mialy", { q: "t-shirt été", page: 1 })).toBe("/b/mialy?q=t-shirt+%C3%A9t%C3%A9");
  });

  it("permet de changer de page en gardant la recherche", () => {
    expect(storefrontHref("mialy", { q: "robe", page: 1 }, { page: 2 })).toBe("/b/mialy?q=robe&page=2");
  });
});
