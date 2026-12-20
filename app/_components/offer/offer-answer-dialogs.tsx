import { acceptOfferAction, declineOfferAction } from "@/app/_actions/trading";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import type { ButtonProps } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

type AnswerProps = {
  offerId: string;
  itemId: string;
  /** L'autre personne de la négociation : l'acheteur pour le vendeur, le vendeur pour l'acheteur. */
  otherName: string;
  amount: number;
  size?: ButtonProps["size"];
};

/** « Refuser » une offre ou une contre-offre : clôt la négociation et prévient l'autre personne, donc on confirme. */
export function DeclineOfferDialog({ offerId, itemId, otherName, amount, size }: AnswerProps) {
  return (
    <ConfirmActionDialog
      action={declineOfferAction}
      fields={{ offerId, itemId }}
      triggerLabel="Refuser"
      triggerVariant="outline"
      triggerSize={size}
      title="Refuser cette proposition ?"
      description={
        <>
          La proposition de <strong>{otherName}</strong> à {formatPrice(amount)} sera refusée et {otherName} en sera
          informé. Cette action est définitive.
        </>
      }
      confirmLabel="Refuser la proposition"
      pendingLabel="Refus…"
      confirmVariant="danger"
    />
  );
}

/** « Accepter » une offre côté vendeur : l'article est bloqué pour l'acheteur et les numéros sont échangés. */
export function SellerAcceptOfferDialog({ offerId, itemId, otherName, amount, size }: AnswerProps) {
  return (
    <ConfirmActionDialog
      action={acceptOfferAction}
      fields={{ offerId, itemId }}
      triggerLabel="Accepter"
      triggerSize={size}
      title="Accepter ce prix ?"
      description={
        <>
          L&apos;article est bloqué <strong>48 h pour {otherName}</strong> à {formatPrice(amount)}. {otherName} te
          paie à la remise, et vos numéros de téléphone sont échangés.
        </>
      }
      confirmLabel="Accepter"
      pendingLabel="Acceptation…"
      cancelLabel="Pas maintenant"
    />
  );
}
