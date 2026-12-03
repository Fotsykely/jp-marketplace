import { Card } from "@/components/ui/card";
import { OfferStatusBadge } from "@/components/item/status-badge";
import { ActionForm } from "@/components/ui/action-form";
import { startCheckoutAction } from "@/app/_actions/trading";
import { canMakeOffer } from "@/domain/items/item-rules";
import type { ItemDetail } from "@/domain/items/item";
import { isPayable } from "@/domain/offers/offer";
import { findMyOfferForItem, isItemFavorited } from "@/infrastructure/container/trading";
import { formatPrice } from "@/lib/format";
import { FavoriteButton } from "./favorite-button";
import { StatusNotice } from "./guest-panel";
import { OfferForm } from "./offer-form";

export async function BuyerPanel({
  item,
  userId,
  token,
}: {
  item: ItemDetail;
  userId: string;
  token: string;
}) {
  const [favorite, myOffer] = await Promise.all([
    isItemFavorited.execute({ itemId: item.id, token }),
    findMyOfferForItem.execute({ itemId: item.id, token }),
  ]);

  const payable = myOffer !== null && isPayable(myOffer, item.status);
  const offerPending = myOffer?.status === "Pending";

  return (
    <div className="flex flex-col gap-4">
      <FavoriteButton itemId={item.id} initialFavorite={favorite} />

      {myOffer ? (
        <Card className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wide">Ton offre</h2>
            <OfferStatusBadge status={myOffer.status} />
          </div>
          <p className="text-2xl font-bold">{formatPrice(myOffer.amount)}</p>
          {payable ? (
            <>
              <p className="text-base">
                Le vendeur a accepté ton offre. L&apos;article t&apos;est réservé pendant 48 h : paie en ligne pour
                le finaliser.
              </p>
              <ActionForm
                action={startCheckoutAction}
                fields={{ itemId: item.id }}
                label={`Payer ${formatPrice(myOffer.amount)}`}
                pendingLabel="Redirection vers le paiement…"
                size="lg"
              />
            </>
          ) : null}
          {offerPending ? <p className="text-base text-muted-fg">En attente de la réponse du vendeur.</p> : null}
        </Card>
      ) : null}

      {!payable && item.status !== "Available" ? <StatusNotice status={item.status} /> : null}

      {canMakeOffer(item, userId) && !offerPending ? (
        <Card className="p-5">
          <OfferForm itemId={item.id} price={item.price} />
        </Card>
      ) : null}
    </div>
  );
}
