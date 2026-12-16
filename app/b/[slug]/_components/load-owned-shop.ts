import "server-only";

import { cache } from "react";

import type { Shop } from "@/domain/shops/shop";
import { getMyShop } from "@/infrastructure/container/shops";
import { getSession } from "@/lib/current-user";
import { loadOrNull } from "@/lib/load-or-null";

/**
 * La boutique si elle appartient au visiteur connecté, sinon `null` (invité, autre compte, ou lecture impossible).
 * L'API publique ne dit pas à qui est la boutique : on la cherche dans celles du compte.
 * Facultatif : en cas d'erreur la vitrine s'affiche simplement sans les actions du propriétaire.
 * Mis en cache le temps de la requête, car plusieurs boutons le demandent. Dépend de la session → sous <Suspense>.
 */
export const loadOwnedShop = cache(async (shopId: string): Promise<Shop | null> =>
  loadOrNull(async () => {
    const session = await getSession();
    return session ? getMyShop.execute({ shopId, token: session.token }) : null;
  }),
);
