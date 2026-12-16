import type { ItemDetail } from "@/domain/items/item";
import { listItemOffers } from "@/infrastructure/container/trading";
import { OffersPanel } from "./offers-panel";
import { SellerReservation } from "./seller-reservation";

const OFFERS_SHOWN = 50;

/** Ce qui se joue sur l'annonce : la réservation en cours (s'il y en a une) et l'historique des offres. */
export async function SellerNegotiation({ item, token }: { item: ItemDetail; token: string }) {
  const offers = await listItemOffers.execute({ itemId: item.id, pageSize: OFFERS_SHOWN, token });
  const accepted = offers.items.find((offer) => offer.status === "Accepted");

  return (
    <>
      {item.status === "Reserved" ? <SellerReservation item={item} offer={accepted} token={token} /> : null}
      <OffersPanel item={item} offers={offers.items} totalCount={offers.totalCount} shown={OFFERS_SHOWN} />
    </>
  );
}
