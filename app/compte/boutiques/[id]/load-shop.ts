import { notFound } from "next/navigation";

import { NotFoundError } from "@/domain/shared/errors";
import type { Shop } from "@/domain/shops/shop";
import { getMyShop } from "@/infrastructure/container/shops";

/**
 * Une boutique inconnue et celle d'un autre compte donnent la même 404 : `getMyShop` ne distingue pas ces deux cas,
 * pour ne rien révéler de l'existence d'une boutique à qui n'en est pas propriétaire.
 */
export async function loadMyShopOrNotFound(id: string, token: string): Promise<Shop> {
  try {
    return await getMyShop.execute({ shopId: id, token });
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}
