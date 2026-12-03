import type { ItemPhoto } from "@/domain/items/item";
import { validatePhotoFile } from "@/domain/items/item-rules";
import type { ItemRepository } from "@/domain/items/item-repository";
import { ValidationError } from "@/domain/shared/errors";

export class UploadItemPhotoUseCase {
  constructor(private readonly items: ItemRepository) {}

  async execute(input: {
    itemId: string;
    file: Blob;
    fileName: string;
    token: string;
  }): Promise<ItemPhoto> {
    const existing = await this.items.listPhotos(input.itemId);
    const problem = validatePhotoFile(input.file, existing.length);
    if (problem) throw new ValidationError(problem, { file: [problem] });

    return this.items.addPhoto(input.itemId, input.file, input.fileName, input.token);
  }
}
