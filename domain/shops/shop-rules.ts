import { ALLOWED_PHOTO_TYPES } from "@/domain/items/item-rules";
import type { MyShops, Shop, ShopImageKind, SlugProblem } from "./shop";

/** Règles du slug, identiques à celles de l'API (`ShopSlug.cs`) qui reste l'autorité. */
export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;

/** Mots qui entreraient en conflit avec une route du site ou de l'API. */
export const RESERVED_SLUGS: readonly string[] = [
  "admin",
  "api",
  "compte",
  "vendre",
  "catalogue",
  "connexion",
  "inscription",
  "aide",
  "slug-available",
];

/** Lettres minuscules et chiffres, par groupes séparés par UN tiret, sans tiret au début ni à la fin. */
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const SLUG_HELP = `${SLUG_MIN_LENGTH} à ${SLUG_MAX_LENGTH} caractères : lettres minuscules, chiffres et tirets (jamais au début ni à la fin).`;

/** Ce que l'utilisateur tape est ramené à la forme que l'API accepte : sans espaces autour, en minuscules. */
export function normalizeSlugInput(value: string): string {
  return value.trim().toLowerCase();
}

/** `null` quand le slug est acceptable. L'unicité (`Taken`) ne peut être vérifiée que par l'API. */
export function validateSlug(slug: string): Exclude<SlugProblem, "Taken"> | null {
  if (slug.length < SLUG_MIN_LENGTH || slug.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(slug)) {
    return "Invalid";
  }
  return RESERVED_SLUGS.includes(slug) ? "Reserved" : null;
}

export function describeSlugProblem(problem: SlugProblem): string {
  switch (problem) {
    case "Invalid":
      return SLUG_HELP;
    case "Reserved":
      return "Cette adresse est réservée : choisis-en une autre.";
    case "Taken":
      return "Cette adresse est déjà prise : choisis-en une autre.";
  }
}

/**
 * Propose un slug à partir du nom de la boutique : « Boutique de Mélanie » → `boutique-de-melanie`.
 * Ce n'est qu'une proposition : le résultat peut être vide, trop court ou réservé, d'où `validateSlug`.
 */
export function slugify(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    // Ces lettres ne se décomposent pas en « lettre + accent » : on les traite à la main.
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  // Couper peut laisser un tiret à la fin.
  return slug.length > SLUG_MAX_LENGTH ? slug.slice(0, SLUG_MAX_LENGTH).replace(/-+$/, "") : slug;
}

/**
 * Adresses à essayer, dans l'ordre, pour une boutique créée sans que l'utilisateur ait choisi : `mélanie` →
 * `melanie`, `melanie-2`, `melanie-3`… (le suffixe laisse de la place sous la limite de longueur).
 * Vide quand le nom ne donne rien d'exploitable (« 日本語 » → aucune lettre latine) : il faut alors demander une adresse.
 */
export function candidateSlugs(name: string, attempts = 5): string[] {
  const base = slugify(name);
  const candidates = [base];
  for (let suffix = 2; suffix <= attempts; suffix += 1) {
    const tail = `-${suffix}`;
    candidates.push(`${base.slice(0, SLUG_MAX_LENGTH - tail.length).replace(/-+$/, "")}${tail}`);
  }
  return candidates.filter((slug) => validateSlug(slug) === null);
}

/** Chemin public de la vitrine. */
export function shopPath(slug: string): string {
  return `/b/${slug}`;
}

/** Bouton « Nouvelle boutique » actif tant que la limite du compte n'est pas atteinte (l'API refuse sinon, 409). */
export function canCreateShop(myShops: Pick<MyShops, "used" | "limit">): boolean {
  return myShops.used < myShops.limit;
}

/**
 * Boutiques proposées dans le formulaire d'annonce : les actives (l'API refuse de publier ou de déplacer un article
 * dans une boutique en pause). À la modification, celle où l'article se trouve déjà reste proposée même en pause :
 * la laisser sélectionnée ne déplace rien.
 */
export function selectableShops<T extends Pick<Shop, "id" | "status">>(shops: readonly T[], currentShopId?: string): T[] {
  return shops.filter((shop) => shop.status === "Active" || shop.id === currentShopId);
}

export const SHOP_IMAGE_LIMITS: Record<ShopImageKind, { maxBytes: number; label: string }> = {
  logo: { maxBytes: 2 * 1024 * 1024, label: "2 Mo" },
  banner: { maxBytes: 5 * 1024 * 1024, label: "5 Mo" },
};

export function validateShopImage(file: { type: string; size: number }, kind: ShopImageKind): string | null {
  if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return "Format non pris en charge (JPEG, PNG ou WebP).";
  }
  const { maxBytes, label } = SHOP_IMAGE_LIMITS[kind];
  if (file.size > maxBytes) return `Image trop lourde (${label} maximum).`;
  return null;
}
