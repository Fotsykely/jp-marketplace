import type { ItemRepository } from "@/domain/items/item-repository";

export class DeleteListingUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(input: { itemId: string; token: string }): Promise<void> {
    return this.items.delete(input.itemId, input.token);
  }
}
