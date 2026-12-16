import { acceptOfferAction, declineOfferAction } from "@/app/_actions/trading";
import { OfferStatusBadge } from "@/components/item/status-badge";
import { ActionForm } from "@/components/ui/action-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ItemDetail } from "@/domain/items/item";
import { isWaitingForMyAnswer, type Offer } from "@/domain/offers/offer";
import { formatDate, formatPrice } from "@/lib/format";
import { CounterOfferDialog } from "@/app/_components/offer/counter-offer-dialog";

/** Offres et contre-offres de l'annonce (réservé au vendeur) : le vendeur répond à celles qui l'attendent. */
export function OffersPanel({
  item,
  offers,
  totalCount,
  shown,
}: {
  item: ItemDetail;
  offers: Offer[];
  totalCount: number;
  shown: number;
}) {
  return (
    <section aria-labelledby="titre-offres" className="flex flex-col gap-3">
      <h2 id="titre-offres" className="text-2xl font-bold uppercase tracking-tight">
        Offres reçues ({totalCount})
      </h2>
      {offers.length === 0 ? (
        <EmptyState
          title="Aucune offre pour l'instant"
          description="Tu seras prévenu ici dès qu'un acheteur propose un prix ou réserve l'article."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {offers.map((offer) => {
            const myTurn = item.status === "Available" && isWaitingForMyAnswer(offer, item.seller.id);
            const waitingForBuyer = item.status === "Available" && offer.status === "Pending" && !myTurn;
            return (
              <li key={offer.id}>
                <Card className="flex flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xl font-bold">{formatPrice(offer.amount)}</p>
                    <OfferStatusBadge status={offer.status} />
                  </div>
                  <p className="text-sm text-muted-fg">
                    {offer.proposedBy === "Seller" ? (
                      <>
                        ta contre-offre à <span className="font-bold text-ink">{offer.buyerUserName}</span>
                      </>
                    ) : (
                      <>
                        de <span className="font-bold text-ink">{offer.buyerUserName}</span>
                      </>
                    )}{" "}
                    · {formatDate(offer.createdAt)}
                  </p>
                  {waitingForBuyer ? (
                    <p className="text-sm text-muted-fg">En attente de la réponse de {offer.buyerUserName}.</p>
                  ) : null}
                  {myTurn ? (
                    <div className="flex flex-wrap gap-3">
                      <ActionForm
                        action={acceptOfferAction}
                        fields={{ offerId: offer.id, itemId: item.id }}
                        label="Accepter"
                        pendingLabel="Acceptation…"
                        size="sm"
                      />
                      <CounterOfferDialog
                        offerId={offer.id}
                        itemId={item.id}
                        by="Seller"
                        price={item.price}
                        otherAmount={offer.amount}
                        otherName={offer.buyerUserName}
                      />
                      <ActionForm
                        action={declineOfferAction}
                        fields={{ offerId: offer.id, itemId: item.id }}
                        label="Refuser"
                        pendingLabel="Refus…"
                        variant="outline"
                        size="sm"
                      />
                    </div>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {totalCount > shown ? <p className="text-sm text-muted-fg">Les {shown} offres les plus récentes sont affichées.</p> : null}
    </section>
  );
}
