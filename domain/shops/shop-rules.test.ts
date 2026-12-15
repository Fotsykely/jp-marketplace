import { describe, expect, it } from "vitest";

import {
  candidateSlugs,
  canCreateShop,
  describeSlugProblem,
  normalizeSlugInput,
  shopPath,
  slugify,
  validateShopImage,
  validateSlug,
  selectableShops,
} from "./shop-rules";

describe("validateSlug", () => {
  it.each(["mialy", "mialy-shop", "boutique-de-melanie", "abc", "a1b", "x".repeat(40), "2024"])(
    "accepte %s",
    (slug) => {
      expect(validateSlug(slug)).toBeNull();
    },
  );

  it.each([
    ["", "vide"],
    ["ab", "trop court"],
    ["x".repeat(41), "trop long"],
    ["Mialy", "majuscule"],
    ["mia ly", "espace"],
    ["mialy_shop", "underscore"],
    ["mélanie", "accent"],
    ["-mialy", "tiret au début"],
    ["mialy-", "tiret à la fin"],
    ["mia--ly", "deux tirets de suite"],
    ["mialy\n", "retour à la ligne final"],
  ])("refuse %j (%s)", (slug) => {
    expect(validateSlug(slug)).toBe("Invalid");
  });

  it.each(["admin", "api", "compte", "vendre", "catalogue", "connexion", "inscription", "aide", "slug-available"])(
    "réserve %s",
    (slug) => {
      expect(validateSlug(slug)).toBe("Reserved");
    },
  );
});

describe("describeSlugProblem", () => {
  it.each(["Invalid", "Reserved", "Taken"] as const)("explique %s sans jargon technique (« slug »)", (problem) => {
    const message = describeSlugProblem(problem);

    expect(message.length).toBeGreaterThan(10);
    expect(message).not.toMatch(/slug/i);
  });
});

describe("normalizeSlugInput", () => {
  it("retire les espaces autour et passe en minuscules", () => {
    expect(normalizeSlugInput("  Mialy-Shop ")).toBe("mialy-shop");
  });
});

describe("slugify", () => {
  it.each([
    ["Boutique de Mélanie", "boutique-de-melanie"],
    ["Mialy", "mialy"],
    ["  Mialy  &  Co !! ", "mialy-co"],
    ["Œuvre d'Æsthète ß", "oeuvre-d-aesthete-ss"],
    ["Crème brûlée", "creme-brulee"],
    ["--déjà--vu--", "deja-vu"],
    ["!!", ""],
    ["", ""],
  ])("%j → %j", (name, expected) => {
    expect(slugify(name)).toBe(expected);
  });

  it("coupe à 40 caractères sans laisser de tiret à la fin", () => {
    const slug = slugify(`${"a".repeat(39)} bbb`);

    expect(slug).toBe("a".repeat(39));
    expect(slug.length).toBeLessThanOrEqual(40);
  });

  it("ne renvoie qu'un résultat que validateSlug sait juger, jamais un slug mal formé", () => {
    for (const name of ["Boutique de Mélanie", "Œuvre", "x".repeat(80), "  a b c  "]) {
      const slug = slugify(name);
      expect(slug === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)).toBe(true);
    }
  });
});

describe("shopPath", () => {
  it("donne le chemin public de la vitrine", () => {
    expect(shopPath("mialy")).toBe("/b/mialy");
  });
});

describe("canCreateShop", () => {
  it("autorise tant que la limite n'est pas atteinte", () => {
    expect(canCreateShop({ used: 0, limit: 2 })).toBe(true);
    expect(canCreateShop({ used: 1, limit: 2 })).toBe(true);
  });

  it("refuse à la limite, ou au-delà si elle a été baissée", () => {
    expect(canCreateShop({ used: 2, limit: 2 })).toBe(false);
    expect(canCreateShop({ used: 3, limit: 2 })).toBe(false);
  });
});

describe("validateShopImage", () => {
  const image = (type: string, size: number) => ({ type, size });
  const MB = 1024 * 1024;

  it("accepte un logo et une bannière valides", () => {
    expect(validateShopImage(image("image/png", 1 * MB), "logo")).toBeNull();
    expect(validateShopImage(image("image/webp", 4 * MB), "banner")).toBeNull();
  });

  it("applique la limite propre à chaque type d'image (2 Mo le logo, 5 Mo la bannière)", () => {
    expect(validateShopImage(image("image/jpeg", 2 * MB), "logo")).toBeNull();
    expect(validateShopImage(image("image/jpeg", 2 * MB + 1), "logo")).toContain("2 Mo");
    expect(validateShopImage(image("image/jpeg", 5 * MB), "banner")).toBeNull();
    expect(validateShopImage(image("image/jpeg", 5 * MB + 1), "banner")).toContain("5 Mo");
  });

  it("refuse un format non pris en charge", () => {
    expect(validateShopImage(image("image/gif", 1000), "logo")).toContain("Format");
    expect(validateShopImage(image("application/pdf", 1000), "banner")).toContain("Format");
  });
});

describe("selectableShops", () => {
  const active = { id: "a", status: "Active" } as const;
  const otherActive = { id: "b", status: "Active" } as const;
  const paused = { id: "p", status: "Paused" } as const;

  it("ne propose que les boutiques actives pour publier", () => {
    expect(selectableShops([active, paused, otherActive])).toEqual([active, otherActive]);
  });

  it("ne propose rien quand toutes les boutiques sont en pause", () => {
    expect(selectableShops([paused])).toEqual([]);
  });

  it("garde la boutique actuelle de l'article à la modification, même en pause", () => {
    expect(selectableShops([active, paused], "p")).toEqual([active, paused]);
  });

  it("n'ajoute pas pour autant une autre boutique en pause", () => {
    const anotherPaused = { id: "q", status: "Paused" } as const;
    expect(selectableShops([active, paused, anotherPaused], "p")).toEqual([active, paused]);
  });

  it("garde l'ordre des boutiques", () => {
    expect(selectableShops([otherActive, active])).toEqual([otherActive, active]);
  });
});

describe("candidateSlugs", () => {
  it("propose l'adresse du nom puis des variantes numérotées", () => {
    expect(candidateSlugs("Mélanie Dupont")).toEqual([
      "melanie-dupont",
      "melanie-dupont-2",
      "melanie-dupont-3",
      "melanie-dupont-4",
      "melanie-dupont-5",
    ]);
  });

  it("garde chaque variante sous la limite de longueur, sans tiret orphelin avant le suffixe", () => {
    const candidates = candidateSlugs("a".repeat(39) + " b");

    expect(candidates.length).toBeGreaterThan(1);
    for (const slug of candidates) {
      expect(slug.length).toBeLessThanOrEqual(40);
      expect(validateSlug(slug)).toBeNull();
    }
  });

  it("écarte une adresse réservée mais garde ses variantes", () => {
    expect(candidateSlugs("admin")).toEqual(["admin-2", "admin-3", "admin-4", "admin-5"]);
  });

  it("n'invente rien quand le nom ne donne aucune lettre latine", () => {
    expect(candidateSlugs("日本語")).toEqual([]);
  });

  it("complète un nom trop court avec un suffixe", () => {
    expect(candidateSlugs("Al")).toEqual(["al-2", "al-3", "al-4", "al-5"]);
  });
});
