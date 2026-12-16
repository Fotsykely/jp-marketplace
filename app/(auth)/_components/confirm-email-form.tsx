"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { confirmEmailAction } from "../actions";
import { FormMessage } from "./form-message";

/** `uid` et `token` viennent du lien de l'e-mail : ils repartent tels quels vers l'API. */
export function ConfirmEmailForm({ uid, token }: { uid: string; token: string }) {
  const [state, formAction] = useActionState(confirmEmailAction, IDLE_FORM_STATE);

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col gap-4 border-2 border-ink bg-paper p-4">
        <div className="flex flex-col gap-2">
          <p className="font-bold">Ton adresse e-mail est confirmée.</p>
          <p className="text-base">Tu peux maintenant publier des articles, faire des offres et réserver.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/catalogue">Parcourir les annonces</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="uid" value={uid} />
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Confirmation…">
        Confirmer mon adresse
      </SubmitButton>
    </form>
  );
}
