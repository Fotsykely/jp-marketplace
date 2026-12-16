import { describe, expect, it } from "vitest";

import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  PhoneRequiredError,
  UnauthorizedError,
  UpstreamError,
  ValidationError,
} from "@/domain/shared/errors";
import { mapProblemToDomainError, normalizeFieldErrors, normalizeFieldKey } from "./problem-details";

describe("normalizeFieldKey", () => {
  it("met la première lettre en minuscule et retire le préfixe JSON path", () => {
    expect(normalizeFieldKey("Title")).toBe("title");
    expect(normalizeFieldKey("CategoryId")).toBe("categoryId");
    expect(normalizeFieldKey("$.price")).toBe("price");
    expect(normalizeFieldKey("amount")).toBe("amount");
  });
});

describe("normalizeFieldErrors", () => {
  it("regroupe les messages par champ et ignore les valeurs invalides", () => {
    expect(
      normalizeFieldErrors({ Title: ["Trop court", "Obligatoire"], "$.price": ["Nombre invalide"], Empty: [], Bad: "x" }),
    ).toEqual({ title: ["Trop court", "Obligatoire"], price: ["Nombre invalide"] });
  });

  it("renvoie un objet vide pour une entrée absurde", () => {
    expect(normalizeFieldErrors(undefined)).toEqual({});
    expect(normalizeFieldErrors("oops")).toEqual({});
  });
});

describe("mapProblemToDomainError", () => {
  it("traduit un 400 de validation en ValidationError avec ses champs", () => {
    const error = mapProblemToDomainError(400, { title: "One or more validation errors occurred.", errors: { amount: ["Doit être inférieur au prix."] } });

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors).toEqual({ amount: ["Doit être inférieur au prix."] });
    expect(error.message).toBe("Doit être inférieur au prix.");
  });

  it("garde le titre de l'API quand il n'y a pas d'erreur de champ", () => {
    const error = mapProblemToDomainError(400, { title: "Requête invalide." });

    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe("Requête invalide.");
  });

  it.each([
    [401, UnauthorizedError],
    [403, ForbiddenError],
    [404, NotFoundError],
    [409, ConflictError],
    [500, UpstreamError],
    [503, UpstreamError],
  ])("traduit le statut %i", (status, expected) => {
    expect(mapProblemToDomainError(status, { title: "Titre de l'API" })).toBeInstanceOf(expected);
  });

  it("reprend le titre français des erreurs métier", () => {
    expect(mapProblemToDomainError(409, { title: "Cet article est déjà réservé." }).message).toBe(
      "Cet article est déjà réservé.",
    );
  });

  it("reconnaît le code phone_required et le dit avec les mots du front (tutoiement)", () => {
    const error = mapProblemToDomainError(409, { title: "Renseignez votre numéro.", code: "phone_required" });

    expect(error).toBeInstanceOf(PhoneRequiredError);
    expect(error).toBeInstanceOf(ConflictError);
    expect(error.message).toMatch(/Ajoute ton numéro/);
  });

  it.each(["other_phone_missing", "too_many_reservations", "buyer_too_many_reservations"])(
    "traduit le code %s en message tutoyé, sans erreur de téléphone",
    (code) => {
      const error = mapProblemToDomainError(409, { title: "Titre de l'API", code });

      expect(error).toBeInstanceOf(ConflictError);
      expect(error).not.toBeInstanceOf(PhoneRequiredError);
      expect(error.message).not.toBe("Titre de l'API");
    },
  );

  it("garde le titre de l'API pour un code inconnu", () => {
    expect(mapProblemToDomainError(409, { title: "Autre refus.", code: "nouveau_code" }).message).toBe("Autre refus.");
  });

  it("fournit un message par défaut quand le corps est vide (401/403 sans corps)", () => {
    expect(mapProblemToDomainError(401).message).toMatch(/session/i);
    expect(mapProblemToDomainError(403).message).not.toBe("");
  });

  it("n'expose jamais le détail d'une erreur serveur", () => {
    const error = mapProblemToDomainError(500, { title: "System.NullReferenceException at Foo.Bar()" });

    expect(error).toBeInstanceOf(UpstreamError);
    expect(error.message).not.toContain("NullReference");
  });
});
