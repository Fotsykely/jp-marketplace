"use client";

import { useActionState } from "react";

import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { resetPasswordAction } from "../actions";
import { PASSWORD_HINT } from "../schemas";
import { FormMessage } from "./form-message";

/** `uid` et `token` viennent du lien de l'e-mail : ils repartent tels quels vers l'API. */
export function ResetPasswordForm({ uid, token }: { uid: string; token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="uid" value={uid} />
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <Field htmlFor="password" label="Nouveau mot de passe" error={errors.password} hint={PASSWORD_HINT}>
        <Input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          {...fieldAria("password", { error: errors.password, hint: true })}
        />
      </Field>
      <Field htmlFor="confirmPassword" label="Confirme le mot de passe" error={errors.confirmPassword}>
        <Input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          {...fieldAria("confirmPassword", { error: errors.confirmPassword })}
        />
      </Field>
      <SubmitButton size="lg" pendingLabel="Enregistrement…">
        Enregistrer le mot de passe
      </SubmitButton>
    </form>
  );
}
