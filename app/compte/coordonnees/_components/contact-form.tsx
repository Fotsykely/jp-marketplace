"use client";

import { useActionState, useState } from "react";

import { updateContactAction } from "@/app/_actions/account";
import { FormMessage } from "@/app/(auth)/_components/form-message";
import { Button } from "@/components/ui/button";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { withSuccessToast } from "@/components/ui/with-success-toast";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export type PhoneSuggestion = { phone: string; label: string };

export function ContactForm({
  phoneNumber,
  isWhatsApp,
  suggestions,
  next,
}: {
  phoneNumber: string;
  isWhatsApp: boolean;
  suggestions: PhoneSuggestion[];
  /** Page où revenir après l'enregistrement (déjà validée côté serveur) ; vide = rester ici. */
  next: string;
}) {
  const [state, formAction] = useActionState(withSuccessToast(updateContactAction), IDLE_FORM_STATE);
  const [phone, setPhone] = useState(phoneNumber);
  const [whatsApp, setWhatsApp] = useState(isWhatsApp);
  const error = state.status === "error" ? state.fieldErrors.phoneNumber : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />

      <p className="text-base">
        Ton numéro reste <strong>privé</strong> : il n&apos;est montré qu&apos;à l&apos;autre personne, une fois qu&apos;un
        article est réservé entre vous, pour organiser la remise. Il est nécessaire pour réserver, faire une offre ou
        y répondre.
      </p>

      <Field
        htmlFor="phoneNumber"
        label="Numéro de téléphone"
        error={error}
        hint="Exemple : 034 12 345 67. Pour un numéro étranger, commence par + et l'indicatif du pays."
      >
        <Input
          name="phoneNumber"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={30}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          {...fieldAria("phoneNumber", { error, hint: true })}
        />
      </Field>

      {suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {suggestions.map((suggestion) => (
            <Button key={suggestion.phone} type="button" variant="outline" size="sm" onClick={() => setPhone(suggestion.phone)}>
              {suggestion.label} ({suggestion.phone})
            </Button>
          ))}
        </div>
      ) : null}

      <label className="flex items-start gap-3 text-base">
        <input
          type="checkbox"
          name="isWhatsApp"
          checked={whatsApp}
          onChange={(event) => setWhatsApp(event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-ink"
        />
        <span>
          <strong>Ce numéro est sur WhatsApp</strong>
          <span className="block text-sm text-muted-fg">
            L&apos;autre personne pourra t&apos;écrire sur WhatsApp en un clic, en plus de t&apos;appeler.
          </span>
        </span>
      </label>

      <SubmitButton size="lg" pendingLabel="Enregistrement…">
        {next ? "Enregistrer et revenir à l'article" : "Enregistrer"}
      </SubmitButton>
    </form>
  );
}
