import type { ItemDetail, NewItemDraft } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";

export class CreateListingUseCase {
  constructor(private readonly items: ItemRepository) {}

  /** Crée l'annonce ; les photos s'envoient ensuite une par une (UploadItemPhotoUseCase). */
  execute(input: { draft: NewItemDraft; token: string }): Promise<ItemDetail> {
    return this.items.create(input.draft, [], input.token);
  }
}
