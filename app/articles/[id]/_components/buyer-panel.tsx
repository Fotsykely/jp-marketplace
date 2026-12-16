import { acceptOfferAction, declineOfferAction, reserveItemAction } from "@/app/_actions/trading";
import { OfferStatusBadge } from "@/components/item/status-badge";
import { ActionForm } from "@/components/ui/action-form";
import { Card } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import type { ItemDetail } from "@/domain/items/item";
import { canMakeOffer, canReserve } from "@/domain/items/item-rules";
import { isReservedForBuyer, isWaitingForMyAnswer, type Offer } from "@/domain/offers/offer";
import { MAX_ACTIVE_RESERVATIONS } from "@/domain/reservations/reservation-rules";
import { findMyOfferForItem, isItemFavorited } from "@/infrastructure/container/trading";
import { formatPrice } from "@/lib/format";
import { CounterOfferDialog } from "@/app/_components/offer/counter-offer-dialog";
import { FavoriteButton } from "./favorite-button";
import { StatusNotice } from "./guest-panel";
import { OfferForm } from "./offer-form";
import { ReservedForBuyer } from "./reserved-for-buyer";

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

  const reservedForMe = myOffer !== null && isReservedForBuyer({ ...myOffer, itemStatus: item.status });
  const waitingForMe = myOffer !== null && isWaitingForMyAnswer(myOffer, userId);
  const waitingForSeller = myOffer?.status === "Pending" && !waitingForMe;

  return (
    <div className="flex flex-col gap-4">
      <FavoriteButton itemId={item.id} initialFavorite={favorite} />

      {reservedForMe ? <ReservedForBuyer item={item} offer={myOffer} token={token} /> : null}

      {myOffer && !reservedForMe ? (
        <MyOfferCard offer={myOffer} item={item} waitingForMe={waitingForMe} waitingForSeller={waitingForSeller} />
      ) : null}

      {!reservedForMe && item.status !== "Available" ? <StatusNotice status={item.status} /> : null}

      {canReserve(item, userId) ? (
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide">Réserver</h2>
              <p className="mt-1 text-base">
                Bloque l&apos;article 48 h au prix affiché. Tu paies le vendeur à la remise.
              </p>
            </div>
            <ConfirmActionDialog
              action={reserveItemAction}
              fields={{ itemId: item.id }}
              triggerLabel={`Réserver à ${formatPrice(item.price)}`}
              triggerSize="lg"
              title="Réserver cet article ?"
              description={
                <>
                  L&apos;article est bloqué <strong>48 h pour toi</strong> à {formatPrice(item.price)}. Tu paies le
                  vendeur à la remise, pas en ligne. Vos numéros de téléphone sont échangés pour organiser la rencontre.
                  Tu peux annuler à tout moment, et avoir {MAX_ACTIVE_RESERVATIONS} réservations en cours au maximum.
                </>
              }
              confirmLabel="Réserver"
              pendingLabel="Réservation…"
              cancelLabel="Pas maintenant"
            />
          </div>
          {canMakeOffer(item, userId) && !waitingForSeller && !waitingForMe ? (
            <div className="flex flex-col gap-3 border-t-2 border-ink pt-5">
              <p className="text-sm font-bold uppercase tracking-wide">Ou propose ton prix</p>
              <OfferForm itemId={item.id} price={item.price} />
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}

/** Ma dernière négociation sur cet article : où elle en est, et ce que je dois faire si c'est à moi de répondre. */
function MyOfferCard({
  offer,
  item,
  waitingForMe,
  waitingForSeller,
}: {
  offer: Offer;
  item: ItemDetail;
  waitingForMe: boolean;
  waitingForSeller: boolean;
}) {
  const sold = offer.status === "Accepted" && item.status === "Sold";

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wide">
          {waitingForMe ? `Contre-offre de ${offer.sellerUserName}` : "Ton offre"}
        </h2>
        <OfferStatusBadge status={offer.status} />
      </div>
      <p className="text-2xl font-bold">{formatPrice(offer.amount)}</p>
      {waitingForSeller ? <p className="text-base text-muted-fg">En attente de la réponse du vendeur.</p> : null}
      {sold ? <p className="text-base">Vente conclue : cet article est à toi.</p> : null}

      {waitingForMe ? (
        <>
          <p className="text-base">
            Le vendeur te propose <strong>{formatPrice(offer.amount)}</strong> au lieu de {formatPrice(offer.itemPrice)}.
            Si tu acceptes, l&apos;article est bloqué 48 h pour toi et tu paies à la remise.
          </p>
          <div className="flex flex-wrap gap-3">
            <ConfirmActionDialog
              action={acceptOfferAction}
              fields={{ offerId: offer.id, itemId: item.id }}
              triggerLabel={`Accepter à ${formatPrice(offer.amount)}`}
              title="Accepter ce prix ?"
              description={
                <>
                  L&apos;article est bloqué <strong>48 h pour toi</strong> à {formatPrice(offer.amount)}. Tu paies le
                  vendeur à la remise, et vos numéros de téléphone sont échangés.
                </>
              }
              confirmLabel="Accepter"
              pendingLabel="Acceptation…"
              cancelLabel="Pas maintenant"
            />
            <ActionForm
              action={declineOfferAction}
              fields={{ offerId: offer.id, itemId: item.id }}
              label="Refuser"
              pendingLabel="Refus…"
              variant="outline"
            />
            <CounterOfferDialog
              offerId={offer.id}
              itemId={item.id}
              by="Buyer"
              price={item.price}
              otherAmount={offer.amount}
              otherName={offer.sellerUserName}
            />
          </div>
        </>
      ) : null}
    </Card>
  );
}
