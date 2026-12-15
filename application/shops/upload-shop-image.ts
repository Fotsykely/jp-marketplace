import { ValidationError } from "@/domain/shared/errors";
import type { ShopImageKind } from "@/domain/shops/shop";
import { validateShopImage } from "@/domain/shops/shop-rules";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class UploadShopImageUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** Renvoie l'URL de l'image enregistrée ; elle remplace l'ancienne. (`async` : l'erreur de validation est une promesse rejetée.) */
  async execute(input: {
    shopId: string;
    kind: ShopImageKind;
    file: Blob;
    fileName: string;
    token: string;
  }): Promise<string> {
    const problem = validateShopImage(input.file, input.kind);
    if (problem) throw new ValidationError(problem, { file: [problem] });

    return this.shops.setImage(input.shopId, input.kind, input.file, input.fileName, input.token);
  }
}
