"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import type { ButtonProps } from "@/components/ui/button";
import { withSuccessToast } from "@/components/ui/with-success-toast";
import { IDLE_FORM_STATE, type FormState } from "@/lib/form-state";

type ActionFormProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  /** Champs cachés envoyés à l'action (identifiants). */
  fields: Record<string, string>;
  label: string;
  pendingLabel?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
};

/**
 * Bouton d'action serveur sans saisie (accepter, refuser, payer, annuler…) :
 * affiche l'erreur sous le bouton et un toast en cas de succès.
 */
export function ActionForm({ action, fields, label, pendingLabel, variant, size, className }: ActionFormProps) {
  const [state, formAction] = useActionState(withSuccessToast(action), IDLE_FORM_STATE);

  return (
    <form action={formAction} className={className}>
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SubmitButton variant={variant} size={size} pendingLabel={pendingLabel}>
        {label}
      </SubmitButton>
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm font-bold text-danger">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
