import { describe, expect, it } from "vitest";

import { accountLinkSchema, forgotPasswordSchema, googleSignUpSchema, registerSchema, resetPasswordSchema } from "./schemas";

const UID = "3f2b8c1e-5a4d-4c6b-9e7f-1a2b3c4d5e6f";
const STRONG = "N3w-Passw0rd!";

describe("forgotPasswordSchema", () => {
  it("accepte une adresse e-mail et retire les espaces autour", () => {
    expect(forgotPasswordSchema.parse({ email: "  alice@example.com  " }).email).toBe("alice@example.com");
  });

  it.each(["", "   ", "alice", "alice@", "@example.com"])("refuse %j avec un message sur le champ email", (email) => {
    const result = forgotPasswordSchema.safeParse({ email });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path[0]).toBe("email");
  });
});

describe("accountLinkSchema", () => {
  it("accepte l'id d'un compte (GUID) et un jeton", () => {
    expect(accountLinkSchema.safeParse({ uid: UID, token: "abc-DEF_123" }).success).toBe(true);
  });

  it.each([
    { uid: undefined, token: "abc" },
    { uid: "pas-un-guid", token: "abc" },
    { uid: "12345", token: "abc" },
    { uid: UID, token: "" },
    { uid: UID, token: undefined },
  ])("refuse un lien abîmé : %j", (link) => {
    expect(accountLinkSchema.safeParse(link).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  const valid = { uid: UID, token: "abc", password: STRONG, confirmPassword: STRONG };

  it("accepte un mot de passe fort saisi deux fois", () => {
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
  });

  it("refuse deux mots de passe différents, avec un message sur la confirmation", () => {
    const result = resetPasswordSchema.safeParse({ ...valid, confirmPassword: `${STRONG}x` });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["confirmPassword"]);
    expect(result.error?.issues[0]?.message).toBe("Les deux mots de passe ne sont pas identiques.");
  });

  it.each([
    ["Short1!", "au moins 8 caractères"],
    ["password123!", "majuscule"],
    ["PASSWORD123!", "minuscule"],
    ["Password!!!!", "chiffre"],
    ["Password1234", "caractère spécial"],
  ])("applique les règles de l'API au mot de passe %j", (password, expected) => {
    const result = resetPasswordSchema.safeParse({ ...valid, password, confirmPassword: password });

    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path[0] === "password" && i.message.includes(expected))).toBe(true);
  });

  it("garde les mêmes règles que l'inscription", () => {
    // Si l'une change et pas l'autre, une personne pourrait s'inscrire avec un mot de passe qu'elle ne pourrait plus réinitialiser.
    for (const password of ["Short1!", "password123!", "PASSWORD123!", "Password!!!!", "Password1234", STRONG]) {
      const register = registerSchema.safeParse({ userName: "alice", email: "a@b.co", password, city: "" });
      const reset = resetPasswordSchema.safeParse({ uid: UID, token: "t", password, confirmPassword: password });
      expect(reset.success).toBe(register.success);
    }
  });

  it("signale un lien abîmé sur uid ou token, pas sur un champ du formulaire", () => {
    const result = resetPasswordSchema.safeParse({ ...valid, uid: "nope" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path[0]).toBe("uid");
  });
});

describe("googleSignUpSchema", () => {
  it("accepte un pseudo et une ville, en retirant les espaces autour", () => {
    const result = googleSignUpSchema.safeParse({ userName: "  jean-eric ", city: " Lyon " });

    expect(result.data).toEqual({ userName: "jean-eric", city: "Lyon" });
  });

  it("fait de la ville vide un null (champ facultatif)", () => {
    expect(googleSignUpSchema.parse({ userName: "jean", city: "   " }).city).toBeNull();
  });

  it("applique les mêmes règles de pseudo que l'inscription", () => {
    for (const userName of ["", "  ", "ab", "x".repeat(51)]) {
      const google = googleSignUpSchema.safeParse({ userName, city: "" });
      const register = registerSchema.safeParse({ userName, email: "a@b.co", password: "Password123!", city: "" });
      expect(google.success).toBe(false);
      expect(register.success).toBe(false);
    }
    expect(googleSignUpSchema.safeParse({ userName: "x".repeat(50), city: "" }).success).toBe(true);
  });

  it("refuse une ville de plus de 100 caractères", () => {
    const result = googleSignUpSchema.safeParse({ userName: "jean", city: "v".repeat(101) });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path[0]).toBe("city");
  });

  it("n'exige ni e-mail ni mot de passe : Google les a déjà fournis", () => {
    expect(googleSignUpSchema.safeParse({ userName: "jean", city: "" }).success).toBe(true);
  });
});
