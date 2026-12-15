import { z } from "zod";

import { describeSlugProblem, normalizeSlugInput, validateSlug } from "@/domain/shops/shop-rules";

/** Mêmes bornes que l'API (nom 2–60, description ≤ 1000, ville ≤ 100, téléphone ≤ 30). */
export const SHOP_FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  descriptionMax: 1000,
  cityMax: 100,
  phoneMax: 30,
} as const;

/** Chiffres, espaces et séparateurs usuels ; un + facultatif au début (même motif que l'API). */
const PHONE_PATTERN = /^\+?[0-9 .()-]{6,30}$/;

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

/** Création et modification d'une boutique : même contenu, mêmes règles. */
export const shopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(SHOP_FIELD_LIMITS.nameMin, `Le nom doit faire au moins ${SHOP_FIELD_LIMITS.nameMin} caractères.`)
    .max(SHOP_FIELD_LIMITS.nameMax, `Le nom ne peut pas dépasser ${SHOP_FIELD_LIMITS.nameMax} caractères.`),
  slug: z
    .string()
    .transform(normalizeSlugInput)
    .superRefine((slug, context) => {
      if (slug === "") {
        context.addIssue({ code: "custom", message: "Choisis l'adresse de ta boutique." });
        return;
      }
      const problem = validateSlug(slug);
      if (problem) context.addIssue({ code: "custom", message: describeSlugProblem(problem) });
    }),
  description: optionalText(
    SHOP_FIELD_LIMITS.descriptionMax,
    `La description ne peut pas dépasser ${SHOP_FIELD_LIMITS.descriptionMax} caractères.`,
  ),
  city: optionalText(SHOP_FIELD_LIMITS.cityMax, `La ville ne peut pas dépasser ${SHOP_FIELD_LIMITS.cityMax} caractères.`),
  contactPhone: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : value))
    .refine(
      (value) => value === null || PHONE_PATTERN.test(value),
      "Numéro invalide : chiffres, espaces et + uniquement (6 à 30 caractères).",
    ),
});

export const SHOP_FIELDS = ["name", "slug", "description", "city", "contactPhone"] as const;
