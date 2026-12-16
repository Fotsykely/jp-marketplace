"use client";

import { useActionState } from "react";

import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { forgotPasswordAction } from "../actions";
import { FormMessage } from "./form-message";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  // Message volontairement neutre : on ne dit pas si l'adresse a un compte.
  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col gap-2 border-2 border-ink bg-paper p-4">
        <p className="font-bold">Vérifie ta boîte mail.</p>
        <p className="text-base">
          Si un compte existe pour cette adresse, tu vas recevoir un e-mail avec un lien pour choisir un nouveau mot de
          passe. Il est valable 1 heure. Pense à regarder tes courriers indésirables.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field htmlFor="email" label="E-mail" error={errors.email}>
        <Input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={values.email}
          {...fieldAria("email", { error: errors.email })}
        />
      </Field>
      <SubmitButton size="lg" pendingLabel="Envoi…">
        Recevoir le lien
      </SubmitButton>
    </form>
  );
}
