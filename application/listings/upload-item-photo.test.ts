import { describe, expect, it } from "vitest";

import type { ItemPhoto } from "@/domain/items/item";
import type { ItemRepository } from "@/domain/items/item-repository";
import { ValidationError } from "@/domain/shared/errors";
import { ITEM_ID } from "@/tests/builders";
import { UploadItemPhotoUseCase } from "./upload-item-photo";

const photo = (id: number): ItemPhoto => ({ id, url: `https://x/${id}.jpg`, position: id });

function setup(existing: number) {
  const uploaded: string[] = [];
  const items = {
    listPhotos: async () => Array.from({ length: existing }, (_, index) => photo(index)),
    addPhoto: async (_id: string, _file: Blob, fileName: string) => {
      uploaded.push(fileName);
      return photo(99);
    },
  } as unknown as ItemRepository;
  return { uploaded, useCase: new UploadItemPhotoUseCase(items) };
}

const file = (type: string, size: number) => new Blob([new Uint8Array(size)], { type });

describe("UploadItemPhotoUseCase", () => {
  it("envoie une photo valide", async () => {
    const { uploaded, useCase } = setup(0);

    await useCase.execute({ itemId: ITEM_ID, file: file("image/jpeg", 1000), fileName: "a.jpg", token: "jwt" });

    expect(uploaded).toEqual(["a.jpg"]);
  });

  it("refuse un format non pris en charge sans appeler l'API", async () => {
    const { uploaded, useCase } = setup(0);

    const error = await useCase
      .execute({ itemId: ITEM_ID, file: file("image/gif", 1000), fileName: "a.gif", token: "jwt" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors.file).toHaveLength(1);
    expect(uploaded).toHaveLength(0);
  });

  it("refuse une neuvième photo", async () => {
    const { uploaded, useCase } = setup(8);

    await expect(
      useCase.execute({ itemId: ITEM_ID, file: file("image/png", 1000), fileName: "b.png", token: "jwt" }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(uploaded).toHaveLength(0);
  });
});
