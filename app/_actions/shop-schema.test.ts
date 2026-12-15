import { describe, expect, it } from "vitest";

import { shopSchema } from "./shop-schema";

const valid = {
  name: "Boutique de Mélanie",
  slug: "melanie",
  description: "",
  city: "",
  contactPhone: "",
};

const issuesOf = (input: Record<string, string>) => {
  const result = shopSchema.safeParse(input);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message]));
};

describe("shopSchema", () => {
  it("accepte une saisie minimale et ramène les champs facultatifs vides à null", () => {
    expect(shopSchema.parse(valid)).toEqual({
      name: "Boutique de Mélanie",
      slug: "melanie",
      description: null,
      city: null,
      contactPhone: null,
    });
  });

  it("nettoie les espaces et met le slug en minuscules", () => {
    const parsed = shopSchema.parse({ ...valid, name: "  Mélanie  ", slug: "  Melanie-Shop ", city: " Lyon " });

    expect(parsed.name).toBe("Mélanie");
    expect(parsed.slug).toBe("melanie-shop");
    expect(parsed.city).toBe("Lyon");
  });

  it("refuse un nom trop court ou trop long", () => {
    expect(issuesOf({ ...valid, name: "A" }).name).toContain("au moins 2");
    expect(issuesOf({ ...valid, name: "x".repeat(61) }).name).toContain("60");
    expect(issuesOf({ ...valid, name: "   " }).name).toBeDefined();
  });

  it("demande une adresse quand le slug est vide", () => {
    expect(issuesOf({ ...valid, slug: "  " }).slug).toBe("Choisis l'adresse de ta boutique.");
  });

  it("explique pourquoi un slug est refusé (forme ou mot réservé)", () => {
    expect(issuesOf({ ...valid, slug: "ab" }).slug).toContain("3 à 40 caractères");
    expect(issuesOf({ ...valid, slug: "mia ly" }).slug).toContain("lettres minuscules");
    expect(issuesOf({ ...valid, slug: "Admin" }).slug).toContain("réservé");
  });

  it("limite la description (1000) et la ville (100)", () => {
    expect(issuesOf({ ...valid, description: "x".repeat(1001) }).description).toContain("1000");
    expect(issuesOf({ ...valid, city: "x".repeat(101) }).city).toContain("100");
    expect(shopSchema.safeParse({ ...valid, description: "x".repeat(1000) }).success).toBe(true);
  });

  it.each(["+261 34 12 345 67", "034 12 345 67", "(033) 12.345.67", "+33612345678"])("accepte le téléphone %s", (phone) => {
    expect(shopSchema.parse({ ...valid, contactPhone: phone }).contactPhone).toBe(phone);
  });

  it.each(["abc", "12345", "06 12 34 56 78 90 12 34 56 78 90 12 34 56", "+33 6 12 34 56 7a"])(
    "refuse le téléphone %s",
    (phone) => {
      expect(issuesOf({ ...valid, contactPhone: phone }).contactPhone).toContain("Numéro invalide");
    },
  );
});
