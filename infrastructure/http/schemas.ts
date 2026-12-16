import "server-only";

import { z } from "zod";

import { CONDITIONS, ITEM_STATUSES } from "@/domain/items/item";
import { OFFER_PARTIES, OFFER_STATUSES } from "@/domain/offers/offer";
import { SHOP_STATUSES, SLUG_PROBLEMS } from "@/domain/shops/shop";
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
  phoneNumber: nullable(z.string()),
  phoneIsWhatsApp: z.boolean(),
  emailConfirmed: z.boolean(),
});

export const authResponseSchema = z.object({
  accessToken: z.string(),
  expiresAt: z.string(),
  user: userSchema,
});

export const shopRefSchema = z.object({
  slug: z.string(),
  name: z.string(),
  logoUrl: optionalPhotoUrl,
});

export const sellerProfileSchema = z.object({
  id: z.string(),
  userName: z.string(),
  city: nullable(z.string()),
  memberSince: z.string(),
  availableItemsCount: z.number(),
  shops: z.array(shopRefSchema),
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
  shop: shopRefSchema,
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
  shop: shopRefSchema,
  photoUrls: photoUrlList,
  createdAt: z.string(),
  updatedAt: nullable(z.string()),
});

export const itemPhotoSchema = z.object({
  id: z.number(),
  url: photoUrl,
  position: z.number(),
});

const shopFields = {
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: nullable(z.string()),
  logoUrl: optionalPhotoUrl,
  bannerUrl: optionalPhotoUrl,
  city: nullable(z.string()),
  contactPhone: nullable(z.string()),
  createdAt: z.string(),
  availableItemsCount: z.number(),
};

export const publicShopSchema = z.object(shopFields);

export const shopSchema = z.object({
  ...shopFields,
  status: z.enum(SHOP_STATUSES),
  updatedAt: nullable(z.string()),
});

export const shopListEntrySchema = z.object({
  slug: z.string(),
  name: z.string(),
  updatedAt: z.string(),
});

export const myShopsSchema = z.object({
  shops: z.array(shopSchema),
  limit: z.number(),
  used: z.number(),
});

export const shopImageSchema = z.object({ url: photoUrl });

export const slugAvailabilitySchema = z.object({
  available: z.boolean(),
  reason: nullable(z.enum(SLUG_PROBLEMS)),
  suggestion: nullable(z.string()),
});

export const offerSchema = z.object({
  id: z.string(),
  itemId: z.string(),
  itemTitle: z.string(),
  itemPrice: z.number(),
  itemStatus: z.enum(ITEM_STATUSES),
  itemPhotoUrl: optionalPhotoUrl,
  sellerId: z.string(),
  sellerUserName: z.string(),
  buyerId: z.string(),
  buyerUserName: z.string(),
  amount: z.number(),
  status: z.enum(OFFER_STATUSES),
  createdAt: z.string(),
  respondedAt: nullable(z.string()),
  proposedBy: z.enum(OFFER_PARTIES),
});

export const reservationSchema = z.object({
  itemId: z.string(),
  itemTitle: z.string(),
  itemPhotoUrl: optionalPhotoUrl,
  itemPrice: z.number(),
  itemStatus: z.enum(ITEM_STATUSES),
  offerId: nullable(z.string()),
  agreedPrice: nullable(z.number()),
  otherPartyId: nullable(z.string()),
  otherPartyUserName: nullable(z.string()),
  reservedAt: nullable(z.string()),
  expiresAt: nullable(z.string()),
  soldAt: nullable(z.string()),
});

export const contactSchema = z.object({
  userId: z.string(),
  userName: z.string(),
  phoneNumber: z.string(),
  phoneInternational: z.string(),
  isWhatsApp: z.boolean(),
});
