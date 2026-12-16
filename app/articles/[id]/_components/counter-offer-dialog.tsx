"use client";

import { useActionState } from "react";

import { counterOfferAction } from "@/app/_actions/trading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { withSuccessToast } from "@/components/ui/with-success-toast";
import type { OfferParty } from "@/domain/offers/offer";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { formatPrice } from "@/lib/format";

const counterWithToast = withSuccessToast(counterOfferAction);

/**
 * « Proposer un autre prix » en réponse à une offre. Le vendeur monte depuis l'offre de l'acheteur, l'acheteur descend
 * depuis la contre-offre du vendeur : à chaque échange les prix se rapprochent. L'API vérifie les mêmes règles.
 */
export function CounterOfferDialog({
  offerId,
  itemId,
  by,
  price,
  otherAmount,
  otherName,
}: {
  offerId: string;
  itemId: string;
  /** Qui répond. */
  by: OfferParty;
  /** Prix demandé de l'article. */
  price: number;
  /** Prix actuellement sur la table (celui de l'autre). */
  otherAmount: number;
  otherName: string;
}) {
  const [state, formAction] = useActionState(counterWithToast, IDLE_FORM_STATE);
  const error = state.status === "error" ? (state.fieldErrors.amount ?? state.message) : undefined;
  const value = state.status === "error" ? state.values.amount : undefined;

  const seller = by === "Seller";
  const hint = seller
    ? `Plus que l'offre de ${otherName} (${formatPrice(otherAmount)}), et moins que ton prix (${formatPrice(price)}).`
    : `Moins que la contre-offre de ${otherName} (${formatPrice(otherAmount)}).`;
  const placeholder = seller ? Math.round((otherAmount + price) / 2) : Math.max(1, Math.floor(otherAmount * 0.95));

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size={seller ? "sm" : "md"}>
          {seller ? "Contre-offre" : "Proposer un autre prix"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form action={formAction} className="flex flex-col gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{seller ? "Répondre par un autre prix" : "Proposer un autre prix"}</DialogTitle>
            <DialogDescription>
              {otherName} propose {formatPrice(otherAmount)} pour un article à {formatPrice(price)}. Chaque proposition
              doit se rapprocher du prix de l&apos;autre.
            </DialogDescription>
          </DialogHeader>
          <input type="hidden" name="offerId" value={offerId} />
          <input type="hidden" name="itemId" value={itemId} />
          <input type="hidden" name="party" value={by} />
          <input type="hidden" name="price" value={price} />
          <input type="hidden" name="otherAmount" value={otherAmount} />
          <Field htmlFor={`amount-${offerId}`} label="Ton prix" error={error} hint={hint}>
            <Input
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder={formatPrice(placeholder)}
              defaultValue={value}
              required
              {...fieldAria(`amount-${offerId}`, { error, hint: true })}
            />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Retour
              </Button>
            </DialogClose>
            <SubmitButton pendingLabel="Envoi…">Envoyer ce prix</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
