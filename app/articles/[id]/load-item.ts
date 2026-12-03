import { notFound } from "next/navigation";

import type { ItemDetail } from "@/domain/items/item";
import { NotFoundError } from "@/domain/shared/errors";
import { getItemDetail } from "@/infrastructure/container/catalog";
import { isUuid } from "@/app/_actions/ids";

/** Identifiant d'URL non fiable : un id mal formé ou inconnu donne une 404, pas une erreur serveur. */
export async function loadItemOrNotFound(id: string): Promise<ItemDetail> {
  if (!isUuid(id)) notFound();
  try {
    return await getItemDetail.execute(id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}
