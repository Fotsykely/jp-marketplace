/** Chiffres, espaces et séparateurs usuels ; un + facultatif au début (même motif que l'API). */
export const PHONE_PATTERN = /^\+?[0-9 .()-]{6,30}$/;

const MIN_DIGITS = 8;
const MAX_DIGITS = 15; // norme E.164

/** Le motif accepte « ()()() » : on exige aussi un nombre de chiffres que peut avoir un vrai numéro. */
export function isPlausiblePhone(typed: string): boolean {
  if (!PHONE_PATTERN.test(typed)) return false;
  const digits = typed.replace(/\D/g, "").length;
  return digits >= MIN_DIGITS && digits <= MAX_DIGITS;
}

/** Numéros distincts (ordre conservé, vides ignorés), pour proposer ceux déjà connus du compte. */
export function distinctPhones(phones: ReadonlyArray<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const phone of phones) {
    const value = phone?.trim();
    const key = value?.replace(/\D/g, "");
    if (!value || !key || seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}
