"use client";

import { useActionState, useEffect, useRef } from "react";

import { makeOfferAction } from "@/app/_actions/trading";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { withSuccessToast } from "@/components/ui/with-success-toast";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { formatPrice } from "@/lib/format";

const makeOfferWithToast = withSuccessToast(makeOfferAction);

export function OfferForm({ itemId, price }: { itemId: string; price: number }) {
  const [state, formAction] = useActionState(makeOfferWithToast, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const error = state.status === "error" ? (state.fieldErrors.amount ?? state.message) : undefined;
  const value = state.status === "error" ? state.values.amount : undefined;

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="itemId" value={itemId} />
      <Field
        htmlFor="amount"
        label="Ton offre"
        error={error}
        hint={`Doit être inférieure au prix demandé (${formatPrice(price)}).`}
      >
        <Input
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder={formatPrice(Math.max(1, Math.floor(price * 0.9)))}
          defaultValue={value}
          required
          {...fieldAria("amount", { error, hint: true })}
        />
      </Field>
      <SubmitButton pendingLabel="Envoi…">Faire une offre</SubmitButton>
    </form>
  );
}
