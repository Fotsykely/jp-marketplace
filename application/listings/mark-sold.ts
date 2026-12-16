import type { ItemRepository } from "@/domain/items/item-repository";

export class MarkSoldUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(input: { itemId: string; token: string }): Promise<void> {
    return this.items.markSold(input.itemId, input.token);
  }
}
