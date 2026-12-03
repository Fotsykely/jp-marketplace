import { beforeAll, describe, expect, it } from "vitest";

type Schemas = typeof import("./schemas");
let schemas: Schemas;

const API = "http://api.test:5088";

beforeAll(async () => {
  process.env.API_BASE_URL = API;
  schemas = await import("./schemas");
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

describe("checkoutSchema", () => {
  it("n'accepte qu'une URL de paiement en https", () => {
    expect(schemas.checkoutSchema.parse({ url: "https://checkout.stripe.com/c/pay/cs_test_1" }).url).toContain("stripe");
    expect(() => schemas.checkoutSchema.parse({ url: "http://evil.test/pay" })).toThrow();
    expect(() => schemas.checkoutSchema.parse({ url: "javascript:alert(1)" })).toThrow();
  });
});
