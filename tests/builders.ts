import type { Category } from "@/domain/categories/category";
import type { ItemDetail, ItemSummary } from "@/domain/items/item";
import type { Offer } from "@/domain/offers/offer";

export const SELLER_ID = "11111111-1111-4111-8111-111111111111";
export const BUYER_ID = "22222222-2222-4222-8222-222222222222";
export const ITEM_ID = "33333333-3333-4333-8333-333333333333";

export const category = (overrides: Partial<Category> = {}): Category => ({
  id: 1,
  name: "Robes",
  slug: "robes",
  parentId: null,
  ...overrides,
});

export const itemSummary = (overrides: Partial<ItemSummary> = {}): ItemSummary => ({
  id: ITEM_ID,
  title: "Robe d'été",
  price: 45,
  brand: "Zara",
  size: "M",
  condition: "VeryGood",
  status: "Available",
  coverPhotoUrl: null,
  sellerUserName: "alice",
  createdAt: "2026-01-01T10:00:00Z",
  ...overrides,
});

export const itemDetail = (overrides: Partial<ItemDetail> = {}): ItemDetail => ({
  id: ITEM_ID,
  title: "Robe d'été",
  description: "Jolie robe portée deux fois.",
  price: 45,
  brand: "Zara",
  size: "M",
  condition: "VeryGood",
  status: "Available",
  category: category({ id: 2, parentId: 1 }),
  seller: { id: SELLER_ID, userName: "alice", city: "Lyon" },
  photoUrls: [],
  createdAt: "2026-01-01T10:00:00Z",
  updatedAt: null,
  ...overrides,
});

export const offer = (overrides: Partial<Offer> = {}): Offer => ({
  id: "44444444-4444-4444-8444-444444444444",
  itemId: ITEM_ID,
  itemTitle: "Robe d'été",
  itemPrice: 45,
  buyerId: BUYER_ID,
  buyerUserName: "bob",
  amount: 40,
  status: "Pending",
  createdAt: "2026-01-02T10:00:00Z",
  respondedAt: null,
  ...overrides,
});
