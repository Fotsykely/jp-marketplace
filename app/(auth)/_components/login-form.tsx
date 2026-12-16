"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { loginAction } from "../actions";
import { FormMessage } from "./form-message";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(loginAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field htmlFor="login" label="Pseudo ou e-mail" error={errors.login}>
        <Input
          name="login"
          autoComplete="username"
          autoCapitalize="none"
          required
          defaultValue={values.login}
          {...fieldAria("login", { error: errors.login })}
        />
      </Field>
      <Field htmlFor="password" label="Mot de passe" error={errors.password}>
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          {...fieldAria("password", { error: errors.password })}
        />
      </Field>
      <Link href="/mot-de-passe-oublie" className="-mt-2 w-fit text-sm font-bold underline underline-offset-4">
        Mot de passe oublié ?
      </Link>
      <SubmitButton size="lg" pendingLabel="Connexion…">
        Se connecter
      </SubmitButton>
    </form>
  );
}
