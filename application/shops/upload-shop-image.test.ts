import { describe, expect, it } from "vitest";

import { ValidationError } from "@/domain/shared/errors";
import type { ShopImageKind } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { SHOP_ID } from "@/tests/builders";
import { UploadShopImageUseCase } from "./upload-shop-image";

function setup() {
  const sent: { kind: ShopImageKind; fileName: string }[] = [];
  const shops = {
    setImage: async (_shopId: string, kind: ShopImageKind, _file: Blob, fileName: string) => {
      sent.push({ kind, fileName });
      return "https://api.test/uploads/shop.png";
    },
  } as unknown as ShopRepository;
  return { sent, useCase: new UploadShopImageUseCase(shops) };
}

const file = (type: string, size: number) => new Blob([new Uint8Array(size)], { type });
const MB = 1024 * 1024;

describe("UploadShopImageUseCase", () => {
  it("envoie un logo valide et renvoie l'URL enregistrée", async () => {
    const { sent, useCase } = setup();

    const url = await useCase.execute({
      shopId: SHOP_ID,
      kind: "logo",
      file: file("image/png", 1000),
      fileName: "logo.png",
      token: "jwt",
    });

    expect(url).toBe("https://api.test/uploads/shop.png");
    expect(sent).toEqual([{ kind: "logo", fileName: "logo.png" }]);
  });

  it("accepte pour une bannière un fichier trop lourd pour un logo", async () => {
    const { sent, useCase } = setup();

    await useCase.execute({
      shopId: SHOP_ID,
      kind: "banner",
      file: file("image/jpeg", 3 * MB),
      fileName: "banner.jpg",
      token: "jwt",
    });

    expect(sent).toHaveLength(1);
  });

  it("refuse un logo de plus de 2 Mo sans appeler l'API", async () => {
    const { sent, useCase } = setup();

    const error = await useCase
      .execute({ shopId: SHOP_ID, kind: "logo", file: file("image/jpeg", 3 * MB), fileName: "big.jpg", token: "jwt" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors.file).toHaveLength(1);
    expect(sent).toHaveLength(0);
  });

  it("refuse un format non pris en charge sans appeler l'API", async () => {
    const { sent, useCase } = setup();

    await expect(
      useCase.execute({ shopId: SHOP_ID, kind: "banner", file: file("image/gif", 1000), fileName: "a.gif", token: "jwt" }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(sent).toHaveLength(0);
  });
});
