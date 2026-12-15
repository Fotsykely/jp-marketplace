import type { ItemChanges } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";

export class UpdateListingUseCase {
  constructor(private readonly items: ItemRepository) {}

  /** `draft.shopId` : déplacer l'article vers une autre de ses boutiques actives (absent = il reste où il est). */
  execute(input: { itemId: string; draft: ItemChanges; token: string }): Promise<void> {
    return this.items.update(input.itemId, input.draft, input.token);
  }
}
