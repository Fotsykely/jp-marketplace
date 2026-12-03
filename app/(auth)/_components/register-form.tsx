"use client";

import { useActionState } from "react";

import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { registerAction } from "../actions";
import { PASSWORD_HINT } from "../schemas";
import { FormMessage } from "./form-message";

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(registerAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field htmlFor="userName" label="Pseudo" error={errors.userName} hint="3 à 50 caractères.">
        <Input
          name="userName"
          autoComplete="username"
          autoCapitalize="none"
          required
          defaultValue={values.userName}
          {...fieldAria("userName", { error: errors.userName, hint: true })}
        />
      </Field>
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
      <Field htmlFor="password" label="Mot de passe" error={errors.password} hint={PASSWORD_HINT}>
        <Input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          {...fieldAria("password", { error: errors.password, hint: true })}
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
