import type { Paged } from "@/domain/shared/pagination";
import type { ItemDetail, ItemDraft, ItemFilters, ItemPhoto, ItemSummary } from "./item";

/** Les méthodes qui reçoivent `token` exigent une session ; les lectures publiques n'en reçoivent pas. */
export interface ItemRepository {
  search(filters: ItemFilters): Promise<Paged<ItemSummary>>;
  getById(id: string): Promise<ItemDetail>;
  listPhotos(id: string): Promise<ItemPhoto[]>;
  create(draft: ItemDraft, photoUrls: string[], token: string): Promise<ItemDetail>;
  update(id: string, draft: ItemDraft, token: string): Promise<void>;
  delete(id: string, token: string): Promise<void>;
  addPhoto(id: string, file: Blob, fileName: string, token: string): Promise<ItemPhoto>;
  deletePhoto(id: string, photoId: number, token: string): Promise<void>;
  cancelReservation(id: string, token: string): Promise<void>;
}
