import { describe, expect, it } from "vitest";

import { challengeFor, createPkce, createState, safeEqual } from "./oauth-flow";

describe("challengeFor", () => {
  it("calcule l'empreinte S256 de la RFC 7636 (annexe B)", () => {
    // Vecteur de test publié dans la norme : si ce calcul change, Google refusera tous les échanges
    expect(challengeFor("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  });
});

describe("createPkce", () => {
  it("donne une clé de 43 caractères URL-safe, et son empreinte", () => {
    const { verifier, challenge } = createPkce();

    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/); // plage permise par PKCE : 43 à 128
    expect(challenge).toBe(challengeFor(verifier));
    expect(challenge).not.toBe(verifier);
    expect(challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("ne redonne jamais la même clé", () => {
    const keys = new Set(Array.from({ length: 50 }, () => createPkce().verifier));

    expect(keys.size).toBe(50);
  });
});

describe("createState", () => {
  it("est aléatoire, assez long et sans caractère gênant dans une adresse", () => {
    const states = new Set(Array.from({ length: 50 }, createState));

    expect(states.size).toBe(50);
    for (const state of states) expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});

describe("safeEqual", () => {
  it("compare deux secrets", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
  });

  it("refuse deux textes de longueurs différentes sans lever d'exception", () => {
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "a")).toBe(false);
  });

  it("accepte deux textes vides identiques, ce que l'appelant écarte avant", () => {
    expect(safeEqual("", "")).toBe(true);
  });
});
