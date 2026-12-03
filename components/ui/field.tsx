import * as React from "react";

import { cn } from "@/lib/utils";

type FieldProps = {
  /** Identifiant du contrôle : relie le label, l'aide et l'erreur. */
  htmlFor: string;
  label: React.ReactNode;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** Attributs ARIA à poser sur le contrôle pour qu'il référence son aide et son erreur. */
export function fieldAria(id: string, { error, hint }: { error?: string; hint?: boolean }) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
  } as const;
}

export function Field({ htmlFor, label, error, hint, optional, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-bold uppercase tracking-wide">
        {label}
        {optional ? (
          <span className="ml-1 font-medium normal-case tracking-normal text-muted-fg">
            (optionnel)
          </span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${htmlFor}-hint`} className="text-sm text-muted-fg">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${htmlFor}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-bold text-danger">
      {message}
    </p>
  );
}
