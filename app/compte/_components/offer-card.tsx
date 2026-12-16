import Link from "next/link";

import { acceptOfferAction, declineOfferAction } from "@/app/_actions/trading";
import { CounterOfferDialog } from "@/app/_components/offer/counter-offer-dialog";
import { ItemThumb } from "@/components/item/item-thumb";
import { OfferStatusBadge } from "@/components/item/status-badge";
import { ActionForm } from "@/components/ui/action-form";
import { Card } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { isWaitingForMyAnswer, type Offer } from "@/domain/offers/offer";
import { formatDate, formatPrice } from "@/lib/format";

/**
 * Une offre vue par le vendeur (`viewer="seller"`, offres reçues) ou par l'acheteur (`viewer="buyer"`, mes offres).
 * Quand c'est à moi de répondre, les boutons sont là : accepter, refuser ou proposer un autre prix.
 */
export function OfferCard({ offer, viewer, userId }: { offer: Offer; viewer: "seller" | "buyer"; userId: string }) {
  const seller = viewer === "seller";
  const myTurn = offer.itemStatus === "Available" && isWaitingForMyAnswer(offer, userId);
  const waitingForOther = offer.status === "Pending" && !myTurn;
  const other = seller ? offer.buyerUserName : offer.sellerUserName;
  const mine = (offer.proposedBy === "Seller") === seller;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex gap-4">
        <ItemThumb photoUrl={offer.itemPhotoUrl} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={`/articles/${offer.itemId}`}
            className="truncate text-lg font-bold underline-offset-4 hover:underline"
          >
            {offer.itemTitle}
          </Link>
          <p className="text-base">
            {mine ? "Ta proposition" : `Proposition de ${other}`} : <strong>{formatPrice(offer.amount)}</strong>{" "}
            <span className="text-muted-fg">(prix demandé {formatPrice(offer.itemPrice)})</span>
          </p>
          <p className="text-sm text-muted-fg">
            {seller ? "Acheteur" : "Vendeur"} : {other} · {formatDate(offer.createdAt)}
          </p>
          {myTurn ? <p className="text-sm font-bold">À toi de répondre.</p> : null}
          {waitingForOther ? <p className="text-sm text-muted-fg">En attente de la réponse de {other}.</p> : null}
          {offer.status === "Accepted" && offer.itemStatus === "Reserved" ? (
            <p className="text-sm font-bold">
              Accord conclu : l&apos;article est réservé.{" "}
              <Link href={seller ? "/compte/ventes?onglet=reservations" : "/compte/offres?onglet=reservations"} className="underline underline-offset-4">
                Voir la réservation
              </Link>
            </p>
          ) : null}
        </div>
        <div className="shrink-0">
          <OfferStatusBadge status={offer.status} />
        </div>
      </div>

      {myTurn ? (
        <div className="flex flex-wrap gap-3">
          {seller ? (
            <ActionForm
              action={acceptOfferAction}
              fields={{ offerId: offer.id, itemId: offer.itemId }}
              label="Accepter"
              pendingLabel="Acceptation…"
              size="sm"
            />
          ) : (
            <ConfirmActionDialog
              action={acceptOfferAction}
              fields={{ offerId: offer.id, itemId: offer.itemId }}
              triggerLabel={`Accepter à ${formatPrice(offer.amount)}`}
              triggerSize="sm"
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
          )}
          <CounterOfferDialog
            offerId={offer.id}
            itemId={offer.itemId}
            by={seller ? "Seller" : "Buyer"}
            price={offer.itemPrice}
            otherAmount={offer.amount}
            otherName={other}
          />
          <ActionForm
            action={declineOfferAction}
            fields={{ offerId: offer.id, itemId: offer.itemId }}
            label="Refuser"
            pendingLabel="Refus…"
            variant="outline"
            size="sm"
          />
        </div>
      ) : null}
    </Card>
  );
}
