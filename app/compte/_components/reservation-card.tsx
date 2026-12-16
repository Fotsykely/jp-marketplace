import Link from "next/link";

import { cancelReservationAction, markSoldAction } from "@/app/_actions/trading";
import { ItemStatusBadge } from "@/components/item/status-badge";
import { ItemThumb } from "@/components/item/item-thumb";
import { ContactLine } from "@/components/reservation/contact-card";
import { TimeLeftText } from "@/components/reservation/time-left";
import { Card } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import type { Contact, Reservation, ReservationRole } from "@/domain/reservations/reservation";
import { formatDate, formatPrice } from "@/lib/format";

/** Une réservation en cours ou une vente conclue, vue par le vendeur ou par l'acheteur. */
export function ReservationCard({
  reservation,
  role,
  contact,
  now,
}: {
  reservation: Reservation;
  role: ReservationRole;
  contact: Contact | null | undefined;
  now: Date;
}) {
  const seller = role === "Seller";
  const reserved = reservation.itemStatus === "Reserved";
  const price = reservation.agreedPrice ?? reservation.itemPrice;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex gap-4">
        <ItemThumb photoUrl={reservation.itemPhotoUrl} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={`/articles/${reservation.itemId}`}
            className="truncate text-lg font-bold underline-offset-4 hover:underline"
          >
            {reservation.itemTitle}
          </Link>
          {reservation.otherPartyUserName ? (
            <p className="text-base">
              {seller ? "Acheteur" : "Vendeur"} : <strong>{reservation.otherPartyUserName}</strong> · prix convenu :{" "}
              <strong>{formatPrice(price)}</strong>
            </p>
          ) : (
            <p className="text-base">
              <strong>Vendu ailleurs</strong> · prix de l&apos;annonce : {formatPrice(reservation.itemPrice)}
            </p>
          )}
          {reserved && reservation.expiresAt ? (
            <p className="text-sm text-muted-fg">
              Réservation : <TimeLeftText expiresAt={reservation.expiresAt} now={now} />
            </p>
          ) : null}
          {!reserved && reservation.soldAt ? (
            <p className="text-sm text-muted-fg">Vendu le {formatDate(reservation.soldAt)}</p>
          ) : null}
        </div>
        <div className="shrink-0">
          <ItemStatusBadge status={reservation.itemStatus} />
        </div>
      </div>

      {reserved ? (
        <>
          {contact ? (
            <ContactLine
              contact={contact}
              message={`Bonjour, c'est pour « ${reservation.itemTitle} » réservé sur JP Marketplace.`}
            />
          ) : (
            <p role="status" className="border-2 border-ink bg-muted p-3 text-sm">
              Le numéro n&apos;est pas disponible pour le moment. Recharge la page dans un instant.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {seller ? (
              <ConfirmActionDialog
                action={markSoldAction}
                fields={{ itemId: reservation.itemId }}
                triggerLabel="Vente conclue"
                triggerSize="sm"
                title="Confirmer la vente ?"
                description={
                  <>
                    Tu as remis « {reservation.itemTitle} » et reçu <strong>{formatPrice(price)}</strong> ? L&apos;annonce
                    passe en « Vendu » <strong>pour de bon</strong> : tu ne pourras pas revenir en arrière.
                  </>
                }
                confirmLabel="Oui, c'est vendu"
                pendingLabel="Enregistrement…"
                cancelLabel="Pas encore"
              />
            ) : null}
            <ConfirmActionDialog
              action={cancelReservationAction}
              fields={{ itemId: reservation.itemId }}
              triggerLabel={seller ? "Annuler la réservation" : "Annuler ma réservation"}
              triggerVariant="outline"
              triggerSize="sm"
              title={seller ? "Annuler la réservation ?" : "Annuler ta réservation ?"}
              description={
                seller
                  ? "L'article redevient disponible tout de suite et l'acheteur perd sa réservation. À faire si la remise ne se fait pas."
                  : "L'article redevient tout de suite disponible pour les autres acheteurs, et ta place de réservation se libère."
              }
              confirmLabel="Annuler la réservation"
              pendingLabel="Annulation…"
              cancelLabel="Garder la réservation"
              confirmVariant="danger"
            />
          </div>
        </>
      ) : null}
    </Card>
  );
}
