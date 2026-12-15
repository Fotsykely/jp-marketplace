import { z } from "zod";

import { CONDITIONS } from "@/domain/items/item";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

/** Mêmes bornes que l'API (titre 3–100, description 10–2000, marque ≤ 50, taille ≤ 20, prix decimal(10,2)). */
export const listingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit faire au moins 3 caractères.")
    .max(100, "Le titre ne peut pas dépasser 100 caractères."),
  description: z
    .string()
    .trim()
    .min(10, "La description doit faire au moins 10 caractères.")
    .max(2000, "La description ne peut pas dépasser 2000 caractères."),
  price: z.coerce
    .number({ error: "Saisis un prix valide." })
    .positive("Le prix doit être supérieur à 0.")
    .max(99_999_999.99, "Ce prix est trop élevé.")
    .refine((value) => Math.round(value * 100) / 100 === value, "Deux décimales maximum."),
  brand: optionalText(50, "La marque ne peut pas dépasser 50 caractères."),
  size: optionalText(20, "La taille ne peut pas dépasser 20 caractères."),
  condition: z.enum(CONDITIONS, { error: "Choisis l'état de l'article." }),
  categoryId: z.coerce
    .number({ error: "Choisis une catégorie." })
    .int("Choisis une catégorie.")
    .positive("Choisis une catégorie."),
});

const SHOP_REQUIRED = "Choisis la boutique de cette annonce.";

/** Création : la boutique est obligatoire (l'API la refuse sinon). */
export const createListingSchema = listingSchema.extend({
  shopId: z.uuid({ error: SHOP_REQUIRED }),
});

/** Modification : vide = l'article reste dans sa boutique ; sinon, la boutique où le déplacer. */
export const updateListingSchema = listingSchema.extend({
  shopId: z
    .union([z.literal(""), z.uuid({ error: "Boutique invalide." })])
    .transform((value) => (value === "" ? undefined : value)),
});

export const LISTING_FIELDS = [
  "title",
  "description",
  "price",
  "brand",
  "size",
  "condition",
  "categoryId",
  "shopId",
] as const;
