import type { ItemDetail } from "@/domain/items/item";
import { isSeller } from "@/domain/items/item-rules";
import { getSession } from "@/lib/current-user";
import { BuyerPanel } from "./buyer-panel";
import { GuestPanel } from "./guest-panel";
import { SellerPanel } from "./seller-panel";

/** Actions possibles sur l'annonce selon le visiteur : invité, acheteur ou vendeur. Dépend de la session → sous <Suspense>. */
export async function ItemActions({ item }: { item: ItemDetail }) {
  const session = await getSession();
  if (!session) return <GuestPanel item={item} />;
  if (isSeller(item, session.user.id)) return <SellerPanel item={item} token={session.token} hasPhone={session.user.phoneNumber !== null} />;
  return <BuyerPanel item={item} userId={session.user.id} token={session.token} />;
}
