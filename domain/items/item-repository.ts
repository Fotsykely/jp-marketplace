import type { Paged } from "@/domain/shared/pagination";
import type { ItemChanges, ItemDetail, ItemFilters, ItemPhoto, ItemSummary, NewItemDraft } from "./item";

/** Les méthodes qui reçoivent `token` exigent une session ; les lectures publiques n'en reçoivent pas. */
export interface ItemRepository {
  search(filters: ItemFilters): Promise<Paged<ItemSummary>>;
  getById(id: string): Promise<ItemDetail>;
  listPhotos(id: string): Promise<ItemPhoto[]>;
  create(draft: NewItemDraft, photoUrls: string[], token: string): Promise<ItemDetail>;
  update(id: string, changes: ItemChanges, token: string): Promise<void>;
  delete(id: string, token: string): Promise<void>;
  addPhoto(id: string, file: Blob, fileName: string, token: string): Promise<ItemPhoto>;
  deletePhoto(id: string, photoId: number, token: string): Promise<void>;
  cancelReservation(id: string, token: string): Promise<void>;
}
