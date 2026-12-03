import "server-only";

import { z } from "zod";

import { CONDITIONS, ITEM_STATUSES } from "@/domain/items/item";
import { OFFER_STATUSES } from "@/domain/offers/offer";
import { getConfig } from "@/infrastructure/config";

/** ASP.NET peut omettre ou renvoyer `null` : on normalise en `null`. */
const nullable = <T extends z.ZodType>(schema: T) => schema.nullish().transform((value) => value ?? null);

/** Les URLs de photos stockées sont relatives (`/uploads/x.jpg`) : on les rend absolues vers l'API. */
export function toAbsoluteUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : new URL(url, getConfig().apiBaseUrl).toString();
}

const photoUrl = z.string().transform(toAbsoluteUrl);

const isBlank = (value: string) => value.trim() === "";

/** L'API renvoie parfois `""` (et non `null`) pour une absence de photo : on le traite comme « pas de photo ». */
const optionalPhotoUrl = z
  .string()
  .nullish()
  .transform((value) => (value && !isBlank(value) ? toAbsoluteUrl(value.trim()) : null));

const photoUrlList = z
  .array(z.string())
  .nullish()
  .transform((urls) => (urls ?? []).filter((url) => !isBlank(url)).map((url) => toAbsoluteUrl(url.trim())));

export const pagedSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.number(),
    pageSize: z.number(),
    totalCount: z.number(),
  });

export const userSchema = z.object({
  id: z.string(),
  userName: z.string(),
  email: z.string(),
  city: nullable(z.string()),
});

export const authResponseSchema = z.object({
  accessToken: z.string(),
  expiresAt: z.string(),
  user: userSchema,
});

export const sellerProfileSchema = z.object({
  id: z.string(),
  userName: z.string(),
  city: nullable(z.string()),
  memberSince: z.string(),
  availableItemsCount: z.number(),
});

export const categorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  parentId: nullable(z.number()),
});

export const itemSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.number(),
  brand: nullable(z.string()),
  size: nullable(z.string()),
  condition: z.enum(CONDITIONS),
  status: z.enum(ITEM_STATUSES),
  coverPhotoUrl: optionalPhotoUrl,
  sellerUserName: z.string(),
  createdAt: z.string(),
});

export const itemDetailSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  brand: nullable(z.string()),
  size: nullable(z.string()),
  condition: z.enum(CONDITIONS),
  status: z.enum(ITEM_STATUSES),
  category: categorySchema,
  seller: z.object({ id: z.string(), userName: z.string(), city: nullable(z.string()) }),
  photoUrls: photoUrlList,
  createdAt: z.string(),
  updatedAt: nullable(z.string()),
});

export const itemPhotoSchema = z.object({
  id: z.number(),
  url: photoUrl,
  position: z.number(),
});

export const offerSchema = z.object({
  id: z.string(),
  itemId: z.string(),
  itemTitle: z.string(),
  itemPrice: z.number(),
  buyerId: z.string(),
  buyerUserName: z.string(),
  amount: z.number(),
  status: z.enum(OFFER_STATUSES),
  createdAt: z.string(),
  respondedAt: nullable(z.string()),
});

export const checkoutSchema = z.object({
  url: z.url().refine((value) => new URL(value).protocol === "https:", "L'URL de paiement doit être en https."),
});
