import { describe, expect, it } from "vitest";

import { deriveSlugStatus } from "./slug-status";

const free = { available: true, reason: null, suggestion: null } as const;

describe("deriveSlugStatus", () => {
  it("ne dit rien tant que le champ est vide", () => {
    expect(deriveSlugStatus("", null)).toEqual({ kind: "empty" });
  });

  it("juge la forme sur place, sans attendre l'API", () => {
    expect(deriveSlugStatus("ab", null)).toMatchObject({ kind: "invalid" });
    expect(deriveSlugStatus("mia ly", null)).toMatchObject({ kind: "invalid" });
    expect(deriveSlugStatus("admin", null)).toMatchObject({ kind: "invalid", message: expect.stringContaining("réservé") });
  });

  it("attend l'API pour un slug bien formé qu'elle n'a pas encore jugé", () => {
    expect(deriveSlugStatus("mialy", null)).toEqual({ kind: "checking" });
  });

  it("ignore une réponse qui concerne un ancien slug (frappe plus rapide que l'API)", () => {
    expect(deriveSlugStatus("mialy-shop", { slug: "mialy", availability: free })).toEqual({ kind: "checking" });
  });

  it("annonce un slug disponible", () => {
    expect(deriveSlugStatus("mialy", { slug: "mialy", availability: free })).toEqual({ kind: "available" });
  });

  it("annonce un slug pris, avec la suggestion de l'API", () => {
    const status = deriveSlugStatus("mialy", {
      slug: "mialy",
      availability: { available: false, reason: "Taken", suggestion: "mialy-2" },
    });

    expect(status).toEqual({ kind: "unavailable", message: expect.stringContaining("déjà pris"), suggestion: "mialy-2" });
  });

  it("reste utilisable quand l'API ne répond pas", () => {
    expect(deriveSlugStatus("mialy", { slug: "mialy", availability: null })).toEqual({ kind: "unknown" });
  });

  describe("en modification (adresse actuelle connue)", () => {
    it("ne vérifie pas l'adresse que la boutique possède déjà", () => {
      expect(deriveSlugStatus("mialy", null, "mialy")).toEqual({ kind: "current" });
    });

    it("n'écoute pas une réponse « prise » pour l'adresse actuelle : c'est la boutique elle-même", () => {
      const taken = { available: false, reason: "Taken", suggestion: "mialy-2" } as const;

      expect(deriveSlugStatus("mialy", { slug: "mialy", availability: taken }, "mialy")).toEqual({ kind: "current" });
    });

    it("juge normalement une autre adresse", () => {
      expect(deriveSlugStatus("mialy-shop", null, "mialy")).toEqual({ kind: "checking" });
      expect(deriveSlugStatus("ab", null, "mialy")).toMatchObject({ kind: "invalid" });
    });

    it("garde « vide » prioritaire sur « actuelle »", () => {
      expect(deriveSlugStatus("", null, "mialy")).toEqual({ kind: "empty" });
    });
  });
});
