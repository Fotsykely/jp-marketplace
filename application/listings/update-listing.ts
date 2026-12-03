import type { ItemDraft } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";

export class UpdateListingUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(input: { itemId: string; draft: ItemDraft; token: string }): Promise<void> {
    return this.items.update(input.itemId, input.draft, input.token);
  }
}
