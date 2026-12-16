import { cancelReservationAction, markSoldAction } from "@/app/_actions/trading";
import { ContactCard, ContactUnavailable } from "@/components/reservation/contact-card";
import { TimeLeftText } from "@/components/reservation/time-left";
import { Card } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import type { ItemDetail } from "@/domain/items/item";
import type { Offer } from "@/domain/offers/offer";
import { reservationEndsAt } from "@/domain/reservations/reservation-rules";
import { ConflictError, ForbiddenError } from "@/domain/shared/errors";
import { getReservationContact } from "@/infrastructure/container/reservations";
import { formatPrice } from "@/lib/format";

/**
 * L'article est réservé : le vendeur voit à qui, à quel prix, comment joindre l'acheteur, et clôt la vente après la remise.
 * `offer` : l'offre acceptée ; absente seulement si elle est hors des offres affichées.
 */
export async function SellerReservation({ item, offer, token }: { item: ItemDetail; offer: Offer | undefined; token: string }) {
  const contact = await getReservationContact.execute({ itemId: item.id, token }).catch((error: unknown) => {
    if (error instanceof ConflictError || error instanceof ForbiddenError) return null;
    throw error;
  });
  const endsAt = offer?.respondedAt ? reservationEndsAt(offer.respondedAt) : null;

  return (
    <Card className="flex flex-col gap-4 bg-brand-soft p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold uppercase tracking-wide">Article réservé</h2>
        {offer ? (
          <p className="text-base">
            Réservé par <strong>{offer.buyerUserName}</strong> à <strong>{formatPrice(offer.amount)}</strong>, à encaisser à la
            remise.
            {endsAt ? (
              <>
                {" "}
                Réservation : <strong><TimeLeftText expiresAt={endsAt} now={new Date()} /></strong>.
              </>
            ) : null}
          </p>
        ) : (
          <p className="text-base">Cet article est réservé, à encaisser à la remise.</p>
        )}
      </div>

      {contact ? (
        <ContactCard
          contact={contact}
          heading="Contacte l'acheteur pour fixer la remise"
          message={`Bonjour, c'est pour « ${item.title} » que tu as réservé sur JP Marketplace.`}
        />
      ) : (
        <ContactUnavailable />
      )}

      <div className="flex flex-wrap gap-3">
        <ConfirmActionDialog
          action={markSoldAction}
          fields={{ itemId: item.id }}
          triggerLabel="Vente conclue"
          title="Confirmer la vente ?"
          description={
            <>
              Tu as remis l&apos;article{offer ? <> et reçu <strong>{formatPrice(offer.amount)}</strong></> : null} ?
              L&apos;annonce passe en « Vendu » <strong>pour de bon</strong> : tu ne pourras pas revenir en arrière.
            </>
          }
          confirmLabel="Oui, c'est vendu"
          pendingLabel="Enregistrement…"
          cancelLabel="Pas encore"
        />
        <ConfirmActionDialog
          action={cancelReservationAction}
          fields={{ itemId: item.id }}
          triggerLabel="Annuler la réservation"
          triggerVariant="outline"
          title="Annuler la réservation ?"
          description="L'article redevient disponible tout de suite et l'acheteur perd sa réservation. À faire si la remise ne se fait pas."
          confirmLabel="Annuler la réservation"
          pendingLabel="Annulation…"
          cancelLabel="Garder la réservation"
          confirmVariant="danger"
        />
      </div>
    </Card>
  );
}
