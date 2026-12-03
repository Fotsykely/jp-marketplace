import type { ItemPhoto } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";

export class ListItemPhotosUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(itemId: string): Promise<ItemPhoto[]> {
    return this.items.listPhotos(itemId);
  }
}
