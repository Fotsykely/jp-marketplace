import { describe, expect, it } from "vitest";

import { catalogueHref, countActiveFilters, parseCatalogueQuery } from "./search-params";

describe("parseCatalogueQuery", () => {
  it("applique les valeurs par défaut sur une URL vide", () => {
    expect(parseCatalogueQuery({})).toEqual({
      q: undefined,
      categorie: undefined,
      prixMin: undefined,
      prixMax: undefined,
      etat: undefined,
      tri: "newest",
      page: 1,
    });
  });

  it("lit tous les paramètres valides", () => {
    expect(
      parseCatalogueQuery({
        q: "  robe  ",
        categorie: "femmes",
        prix_min: "10",
        prix_max: "49,90",
        etat: "VeryGood",
        tri: "price_asc",
        page: "3",
      }),
    ).toEqual({ q: "robe", categorie: "femmes", prixMin: 10, prixMax: 49.9, etat: "VeryGood", tri: "price_asc", page: 3 });
  });

  it("ignore les valeurs invalides au lieu de planter (l'URL est une entrée non fiable)", () => {
    const query = parseCatalogueQuery({
      prix_min: "abc",
      prix_max: "-5",
      etat: "Cassé",
      tri: "hack",
      page: "0",
    });

    expect(query).toMatchObject({ prixMin: undefined, prixMax: undefined, etat: undefined, tri: "newest", page: 1 });
  });

  it("prend la première valeur d'un paramètre répété", () => {
    expect(parseCatalogueQuery({ q: ["robe", "veste"] }).q).toBe("robe");
  });

  it("borne la longueur de la recherche", () => {
    expect(parseCatalogueQuery({ q: "x".repeat(500) }).q).toHaveLength(100);
  });
});

describe("catalogueHref", () => {
  const base = parseCatalogueQuery({});

  it("renvoie /catalogue sans paramètre superflu", () => {
    expect(catalogueHref(base)).toBe("/catalogue");
  });

  it("n'inscrit que les valeurs non par défaut", () => {
    const query = parseCatalogueQuery({ q: "robe", tri: "price_desc", page: "2" });

    expect(catalogueHref(query)).toBe("/catalogue?q=robe&tri=price_desc&page=2");
  });

  it("permet de retirer un filtre et de revenir à la page 1", () => {
    const query = parseCatalogueQuery({ q: "robe", categorie: "femmes", page: "4" });

    expect(catalogueHref(query, { q: undefined, page: 1 })).toBe("/catalogue?categorie=femmes");
  });

  it("encode correctement la recherche", () => {
    expect(catalogueHref({ ...base, q: "t-shirt & co" })).toBe("/catalogue?q=t-shirt+%26+co");
  });
});

describe("countActiveFilters", () => {
  it("compte les filtres, pas le tri ni la page", () => {
    expect(countActiveFilters(parseCatalogueQuery({ q: "a", prix_min: "5", tri: "price_asc", page: "2" }))).toBe(2);
    expect(countActiveFilters(parseCatalogueQuery({}))).toBe(0);
  });
});
