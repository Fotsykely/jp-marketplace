import type { ItemDetail } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";

export class GetItemDetailUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(itemId: string): Promise<ItemDetail> {
    return this.items.getById(itemId);
  }
}
