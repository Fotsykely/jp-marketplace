import type { ItemSummary } from "@/domain/items/item";
import type { PageRequest, Paged } from "@/domain/shared/pagination";
import type {
  MyShops,
  PublicShop,
  Shop,
  ShopDraft,
  ShopImageKind,
  ShopListEntry,
  SlugAvailability,
} from "./shop";

/** Les méthodes qui reçoivent `token` exigent une session ; les lectures publiques n'en reçoivent pas. */
export interface ShopRepository {
  getPublic(slug: string): Promise<PublicShop>;
  listPublic(request: PageRequest): Promise<Paged<ShopListEntry>>;
  checkSlug(slug: string): Promise<SlugAvailability>;

  listMine(token: string): Promise<MyShops>;
  create(draft: ShopDraft, token: string): Promise<Shop>;
  update(shopId: string, draft: ShopDraft, token: string): Promise<Shop>;
  /** Idempotents côté API. */
  pause(shopId: string, token: string): Promise<void>;
  resume(shopId: string, token: string): Promise<void>;
  /** 409 si un article de la boutique est réservé, vendu ou payé : l'API conseille alors la pause. */
  delete(shopId: string, token: string): Promise<void>;

  /** Tous les articles de la boutique, quel que soit leur statut, même boutique en pause (propriétaire seulement). */
  listItems(shopId: string, request: PageRequest, token: string): Promise<Paged<ItemSummary>>;

  /** Renvoie l'URL (absolue) de l'image enregistrée. */
  setImage(shopId: string, kind: ShopImageKind, file: Blob, fileName: string, token: string): Promise<string>;
  removeImage(shopId: string, kind: ShopImageKind, token: string): Promise<void>;
}
