import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** 32 octets aléatoires en Base64Url : 43 caractères, dans la plage permise par PKCE (43 à 128). */
const randomToken = () => randomBytes(32).toString("base64url");

/** `state` : empêche qu'un lien de retour fabriqué par un tiers ouvre une session (attaque « login CSRF »). */
export function createState(): string {
  return randomToken();
}

/** PKCE (RFC 7636) : la clé reste dans un cookie de ce navigateur, seule son empreinte part chez Google. */
export function challengeFor(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function createPkce(): { verifier: string; challenge: string } {
  const verifier = randomToken();
  return { verifier, challenge: challengeFor(verifier) };
}

/** Comparaison en temps constant de deux secrets (le `state` reçu et celui qu'on avait gardé). */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
