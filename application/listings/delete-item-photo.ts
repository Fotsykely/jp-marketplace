import type { ItemRepository } from "@/domain/items/item-repository";

export class DeleteItemPhotoUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(input: { itemId: string; photoId: number; token: string }): Promise<void> {
    return this.items.deletePhoto(input.itemId, input.photoId, input.token);
  }
}
