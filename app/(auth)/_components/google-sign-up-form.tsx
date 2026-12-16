"use client";

import { useActionState } from "react";

import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { completeGoogleSignUpAction } from "../actions";
import { FormMessage } from "./form-message";

export function GoogleSignUpForm({ suggestedUserName }: { suggestedUserName: string }) {
  const [state, formAction] = useActionState(completeGoogleSignUpAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field
        htmlFor="userName"
        label="Pseudo"
        error={errors.userName}
        hint="3 à 50 caractères. C'est le nom que les autres voient sur tes annonces et tes offres."
      >
        <Input
          name="userName"
          autoComplete="username"
          autoCapitalize="none"
          required
          defaultValue={values.userName ?? suggestedUserName}
          {...fieldAria("userName", { error: errors.userName, hint: true })}
        />
      </Field>
      <Field htmlFor="city" label="Ville" error={errors.city} optional>
        <Input
          name="city"
          autoComplete="address-level2"
          defaultValue={values.city}
          {...fieldAria("city", { error: errors.city })}
        />
      </Field>
      <SubmitButton size="lg" pendingLabel="Création du compte…">
        Créer mon compte
      </SubmitButton>
    </form>
  );
}
