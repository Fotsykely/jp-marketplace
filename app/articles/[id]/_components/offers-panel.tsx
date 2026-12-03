import { acceptOfferAction, declineOfferAction } from "@/app/_actions/trading";
import { OfferStatusBadge } from "@/components/item/status-badge";
import { ActionForm } from "@/components/ui/action-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ItemStatus } from "@/domain/items/item";
import { isPending } from "@/domain/offers/offer";
import { listItemOffers } from "@/infrastructure/container/trading";
import { formatDate, formatPrice } from "@/lib/format";

const OFFERS_SHOWN = 50;

/** Offres reçues sur l'annonce (réservé au vendeur). */
export async function OffersPanel({
  itemId,
  itemStatus,
  token,
}: {
  itemId: string;
  itemStatus: ItemStatus;
  token: string;
}) {
  const offers = await listItemOffers.execute({ itemId, pageSize: OFFERS_SHOWN, token });

  return (
    <section aria-labelledby="titre-offres" className="flex flex-col gap-3">
      <h2 id="titre-offres" className="text-2xl font-bold uppercase tracking-tight">
        Offres reçues ({offers.totalCount})
      </h2>
      {offers.items.length === 0 ? (
        <EmptyState title="Aucune offre pour l'instant" description="Tu seras prévenu ici dès qu'un acheteur propose un prix." />
      ) : (
        <ul className="flex flex-col gap-3">
          {offers.items.map((offer) => (
            <li key={offer.id}>
              <Card className="flex flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xl font-bold">{formatPrice(offer.amount)}</p>
                  <OfferStatusBadge status={offer.status} />
                </div>
                <p className="text-sm text-muted-fg">
                  de <span className="font-bold text-ink">{offer.buyerUserName}</span> · {formatDate(offer.createdAt)}
                </p>
                {isPending(offer) && itemStatus === "Available" ? (
                  <div className="flex flex-wrap gap-3">
                    <ActionForm
                      action={acceptOfferAction}
                      fields={{ offerId: offer.id, itemId }}
                      label="Accepter"
                      pendingLabel="Acceptation…"
                      size="sm"
                    />
                    <ActionForm
                      action={declineOfferAction}
                      fields={{ offerId: offer.id, itemId }}
                      label="Refuser"
                      pendingLabel="Refus…"
                      variant="outline"
                      size="sm"
                    />
                  </div>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}
      {offers.totalCount > OFFERS_SHOWN ? (
        <p className="text-sm text-muted-fg">Les {OFFERS_SHOWN} offres les plus récentes sont affichées.</p>
      ) : null}
    </section>
  );
}
