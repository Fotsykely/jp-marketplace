import type { ItemSummary } from "@/domain/items/item";
import type { PageRequest, Paged } from "@/domain/shared/pagination";

export interface FavoriteRepository {
  /** Idempotent côté API. 409 si l'article appartient à l'utilisateur. */
  add(itemId: string, token: string): Promise<void>;
  remove(itemId: string, token: string): Promise<void>;
  listMine(request: PageRequest, token: string): Promise<Paged<ItemSummary>>;
}
