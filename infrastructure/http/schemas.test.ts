import { beforeAll, describe, expect, it } from "vitest";

type Schemas = typeof import("./schemas");
let schemas: Schemas;

const API = "http://api.test:5088";

beforeAll(async () => {
  process.env.API_BASE_URL = API;
  schemas = await import("./schemas");
});

const user = (overrides: Record<string, unknown> = {}) => ({
  id: "u1",
  userName: "alice",
  email: "alice@example.com",
  city: null,
  phoneNumber: null,
  phoneIsWhatsApp: true,
  emailConfirmed: false,
  ...overrides,
});

const summary = (overrides: Record<string, unknown> = {}) => ({
  id: "i1",
  title: "T-shirt",
  price: 1,
  brand: null,
  size: null,
  condition: "Good",
  status: "Available",
  coverPhotoUrl: null,
  sellerUserName: "alice",
  shop: { slug: "alice", name: "Boutique d'Alice", logoUrl: null },
  createdAt: "2026-01-01T00:00:00Z",
  ...overrides,
});

describe("itemSummarySchema — photo de couverture", () => {
  it.each([[null], [undefined], [""], ["   "]])("traite %j comme « pas de photo »", (value) => {
    const parsed = schemas.itemSummarySchema.parse(summary({ coverPhotoUrl: value }));

    expect(parsed.coverPhotoUrl).toBeNull();
  });

  it("rend absolue une URL relative de l'API", () => {
    const parsed = schemas.itemSummarySchema.parse(summary({ coverPhotoUrl: "/uploads/a.jpg" }));

    expect(parsed.coverPhotoUrl).toBe(`${API}/uploads/a.jpg`);
  });

  it("garde intacte une URL absolue", () => {
    const parsed = schemas.itemSummarySchema.parse(
      summary({ coverPhotoUrl: "https://picsum.photos/seed/robe/600/800" }),
    );

    expect(parsed.coverPhotoUrl).toBe("https://picsum.photos/seed/robe/600/800");
  });

  it("normalise les champs absents ou null en null", () => {
    const parsed = schemas.itemSummarySchema.parse(summary({ brand: undefined, size: undefined }));

    expect(parsed.brand).toBeNull();
    expect(parsed.size).toBeNull();
  });
});

describe("itemDetailSchema — photos", () => {
  const detail = (photoUrls: unknown) => ({
    id: "i1",
    title: "Robe",
    description: "Description assez longue",
    price: 45,
    brand: null,
    size: null,
    condition: "VeryGood",
    status: "Reserved",
    category: { id: 2, name: "Robes", slug: "robes", parentId: 1 },
    seller: { id: "s1", userName: "alice", city: null },
    shop: { slug: "alice", name: "Boutique d'Alice", logoUrl: null },
    photoUrls,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: null,
  });

  it("retire les URLs vides et rend les autres absolues", () => {
    const parsed = schemas.itemDetailSchema.parse(detail(["", "/uploads/b.png", "https://x.test/c.jpg", "  "]));

    expect(parsed.photoUrls).toEqual([`${API}/uploads/b.png`, "https://x.test/c.jpg"]);
  });

  it("accepte l'absence de liste de photos", () => {
    expect(schemas.itemDetailSchema.parse(detail(undefined)).photoUrls).toEqual([]);
    expect(schemas.itemDetailSchema.parse(detail(null)).photoUrls).toEqual([]);
  });

  it("refuse un statut ou un état inconnu (contrat rompu)", () => {
    expect(() => schemas.itemDetailSchema.parse({ ...detail([]), status: "Archived" })).toThrow();
    expect(() => schemas.itemDetailSchema.parse({ ...detail([]), condition: "Broken" })).toThrow();
  });
});

describe("offerSchema", () => {
  const apiOffer = {
    id: "o1",
    itemId: "i1",
    itemTitle: "Robe",
    itemPrice: 45,
    itemStatus: "Reserved",
    itemPhotoUrl: null,
    sellerId: "s1",
    sellerUserName: "alice",
    buyerId: "b1",
    buyerUserName: "bob",
    amount: 40,
    status: "Countered",
    createdAt: "2026-01-01T10:00:00Z",
    respondedAt: null,
    proposedBy: "Seller",
  };

  it("lit une contre-offre avec son auteur et le statut de l'article", () => {
    const parsed = schemas.offerSchema.parse(apiOffer);

    expect(parsed.status).toBe("Countered");
    expect(parsed.proposedBy).toBe("Seller");
    expect(parsed.itemStatus).toBe("Reserved");
  });

  it("refuse un auteur ou un statut inconnu (contrat rompu)", () => {
    expect(() => schemas.offerSchema.parse({ ...apiOffer, proposedBy: "Admin" })).toThrow();
    expect(() => schemas.offerSchema.parse({ ...apiOffer, status: "Expired" })).toThrow();
  });
});

describe("reservationSchema et contactSchema", () => {
  it("accepte un article « vendu ailleurs » : aucune offre derrière", () => {
    const parsed = schemas.reservationSchema.parse({
      itemId: "i1",
      itemTitle: "Robe",
      itemPhotoUrl: null,
      itemPrice: 45,
      itemStatus: "Sold",
      offerId: null,
      agreedPrice: null,
      otherPartyId: null,
      otherPartyUserName: null,
      reservedAt: null,
      expiresAt: null,
      soldAt: "2026-01-03T10:00:00Z",
    });

    expect(parsed.offerId).toBeNull();
  });

  it("lit le contact de l'autre personne", () => {
    const parsed = schemas.contactSchema.parse({
      userId: "u1",
      userName: "bob",
      phoneNumber: "033 98 765 43",
      phoneInternational: "+261339876543",
      isWhatsApp: true,
    });

    expect(parsed.phoneInternational).toBe("+261339876543");
  });
});

describe("boutique d'un article", () => {
  it("rend absolu le logo de la boutique et traite un logo vide comme « pas de logo »", () => {
    const withLogo = schemas.itemSummarySchema.parse(
      summary({ shop: { slug: "mialy", name: "Mialy", logoUrl: "/uploads/logo.png" } }),
    );
    const withoutLogo = schemas.itemSummarySchema.parse(
      summary({ shop: { slug: "mialy", name: "Mialy", logoUrl: "" } }),
    );

    expect(withLogo.shop).toEqual({ slug: "mialy", name: "Mialy", logoUrl: `${API}/uploads/logo.png` });
    expect(withoutLogo.shop.logoUrl).toBeNull();
  });

  it("refuse un article sans boutique (contrat rompu)", () => {
    expect(() => schemas.itemSummarySchema.parse(summary({ shop: undefined }))).toThrow();
  });
});

describe("sellerProfileSchema — boutiques", () => {
  const profile = (shops: unknown) => ({
    id: "u1",
    userName: "alice",
    city: null,
    memberSince: "2026-01-01T00:00:00Z",
    availableItemsCount: 2,
    shops,
  });

  it("lit la liste des boutiques actives du vendeur", () => {
    const parsed = schemas.sellerProfileSchema.parse(
      profile([{ slug: "alice", name: "Alice", logoUrl: null }]),
    );

    expect(parsed.shops).toEqual([{ slug: "alice", name: "Alice", logoUrl: null }]);
  });

  it("accepte un vendeur sans boutique active", () => {
    expect(schemas.sellerProfileSchema.parse(profile([])).shops).toEqual([]);
  });
});

describe("shopSchema et publicShopSchema", () => {
  const publicShop = (overrides: Record<string, unknown> = {}) => ({
    id: "s1",
    name: "Mialy",
    slug: "mialy",
    description: null,
    logoUrl: "/uploads/logo.png",
    bannerUrl: "",
    city: "Antananarivo",
    contactPhone: null,
    createdAt: "2026-01-01T00:00:00Z",
    availableItemsCount: 3,
    ...overrides,
  });

  it("normalise la vitrine publique : images absolues, absences en null", () => {
    const parsed = schemas.publicShopSchema.parse(publicShop({ description: undefined }));

    expect(parsed.logoUrl).toBe(`${API}/uploads/logo.png`);
    expect(parsed.bannerUrl).toBeNull();
    expect(parsed.description).toBeNull();
    expect(parsed.contactPhone).toBeNull();
  });

  it("lit la vue du propriétaire avec son statut", () => {
    const parsed = schemas.shopSchema.parse({ ...publicShop(), status: "Paused", updatedAt: "2026-02-01T00:00:00Z" });

    expect(parsed.status).toBe("Paused");
    expect(parsed.updatedAt).toBe("2026-02-01T00:00:00Z");
  });

  it("refuse un statut inconnu (contrat rompu)", () => {
    expect(() => schemas.shopSchema.parse({ ...publicShop(), status: "Archived", updatedAt: null })).toThrow();
  });
});

describe("myShopsSchema", () => {
  it("lit les boutiques avec la limite et le nombre utilisé", () => {
    const shop = {
      id: "s1",
      name: "Mialy",
      slug: "mialy",
      description: null,
      logoUrl: null,
      bannerUrl: null,
      city: null,
      contactPhone: null,
      status: "Active",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: null,
      availableItemsCount: 0,
    };

    const parsed = schemas.myShopsSchema.parse({ shops: [shop], limit: 2, used: 1 });

    expect(parsed).toMatchObject({ limit: 2, used: 1 });
    expect(parsed.shops).toHaveLength(1);
  });
});

describe("slugAvailabilitySchema", () => {
  it("lit un slug libre, sans raison ni suggestion", () => {
    expect(schemas.slugAvailabilitySchema.parse({ available: true, reason: null, suggestion: null })).toEqual({
      available: true,
      reason: null,
      suggestion: null,
    });
  });

  it("lit un slug pris avec sa suggestion, et tolère des champs absents", () => {
    expect(
      schemas.slugAvailabilitySchema.parse({ available: false, reason: "Taken", suggestion: "mialy-2" }),
    ).toEqual({ available: false, reason: "Taken", suggestion: "mialy-2" });
    expect(schemas.slugAvailabilitySchema.parse({ available: true }).reason).toBeNull();
  });

  it("refuse une raison inconnue", () => {
    expect(() => schemas.slugAvailabilitySchema.parse({ available: false, reason: "Banned" })).toThrow();
  });
});

describe("shopImageSchema", () => {
  it("rend absolue l'URL de l'image enregistrée", () => {
    expect(schemas.shopImageSchema.parse({ url: "/uploads/shops/a.png" }).url).toBe(`${API}/uploads/shops/a.png`);
  });
});

describe("userSchema", () => {
  it("reprend l'état de confirmation de l'adresse e-mail", () => {
    expect(schemas.userSchema.parse(user({ emailConfirmed: true })).emailConfirmed).toBe(true);
    expect(schemas.userSchema.parse(user({ emailConfirmed: false })).emailConfirmed).toBe(false);
  });

  it("refuse une réponse sans cet état : l'interface ne doit pas deviner", () => {
    const withoutFlag: Record<string, unknown> = user();
    delete withoutFlag.emailConfirmed;

    expect(schemas.userSchema.safeParse(withoutFlag).success).toBe(false);
  });

  it("est celui de la réponse de connexion", () => {
    const response = { accessToken: "jwt", expiresAt: "2026-12-24T00:00:00Z", user: user({ emailConfirmed: true }) };

    expect(schemas.authResponseSchema.parse(response).user.emailConfirmed).toBe(true);
  });
});
