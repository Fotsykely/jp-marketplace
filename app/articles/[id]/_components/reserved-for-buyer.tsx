import { cancelReservationAction } from "@/app/_actions/trading";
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

/** L'article est bloqué pour moi : temps restant, contact du vendeur, et possibilité d'annuler. */
export async function ReservedForBuyer({ item, offer, token }: { item: ItemDetail; offer: Offer; token: string }) {
  const contact = await getReservationContact.execute({ itemId: item.id, token }).catch((error: unknown) => {
    // Réservation qui vient de se terminer ou numéro absent : on l'indique sur place plutôt que de casser la page.
    if (error instanceof ConflictError || error instanceof ForbiddenError) return null;
    throw error;
  });
  const endsAt = offer.respondedAt ? reservationEndsAt(offer.respondedAt) : null;

  return (
    <Card className="flex flex-col gap-4 bg-brand-soft p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold uppercase tracking-wide">Réservé pour toi</h2>
        <p className="text-2xl font-bold">{formatPrice(offer.amount)}</p>
        <p className="text-base">
          Tu paies <strong>{offer.sellerUserName}</strong> à la remise, pas en ligne.
          {endsAt ? (
            <>
              {" "}
              Réservation : <strong><TimeLeftText expiresAt={endsAt} now={new Date()} /></strong>.
            </>
          ) : null}
        </p>
      </div>

      {contact ? (
        <ContactCard
          contact={contact}
          heading="Contacte le vendeur pour fixer la remise"
          message={`Bonjour, je t'écris pour « ${item.title} » que je viens de réserver sur JP Marketplace.`}
        />
      ) : (
        <ContactUnavailable />
      )}

      <div>
        <ConfirmActionDialog
          action={cancelReservationAction}
          fields={{ itemId: item.id }}
          triggerLabel="Annuler ma réservation"
          triggerVariant="outline"
          title="Annuler ta réservation ?"
          description="L'article redevient tout de suite disponible pour les autres acheteurs, et ta place de réservation se libère. Tu pourras le réserver de nouveau s'il est encore là."
          confirmLabel="Annuler la réservation"
          pendingLabel="Annulation…"
          cancelLabel="Garder la réservation"
          confirmVariant="danger"
        />
      </div>
    </Card>
  );
}
