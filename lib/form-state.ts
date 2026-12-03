import { redirect, unstable_rethrow } from "next/navigation";
import type { ZodError } from "zod";

import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  UpstreamError,
  ValidationError,
} from "@/domain/shared/errors";

/** État renvoyé par les Server Actions utilisées avec `useActionState`. */
export type FormState =
  | { status: "idle" }
  | { status: "success"; message?: string }
  | {
      status: "error";
      message: string;
      /** Premier message par champ du formulaire. */
      fieldErrors: Record<string, string>;
      /** Valeurs saisies, pour ne pas vider le formulaire (React le réinitialise après une action). */
      values: Record<string, string>;
    };

export const IDLE_FORM_STATE: FormState = { status: "idle" };

export function formValues(formData: FormData, names: readonly string[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const name of names) {
    const value = formData.get(name);
    if (typeof value === "string") values[name] = value;
  }
  return values;
}

export function firstFieldErrors(fieldErrors: Readonly<Record<string, readonly string[]>>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (messages[0]) result[field] = messages[0];
  }
  return result;
}

/** Premier message de chaque champ en échec d'une validation zod. */
export function zodFieldErrors(error: ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !(field in result)) result[field] = issue.message;
  }
  return result;
}

export function errorState(
  message: string,
  values: Record<string, string> = {},
  fieldErrors: Record<string, string> = {},
): FormState {
  return { status: "error", message, fieldErrors, values };
}

/**
 * Unique endroit qui traduit une erreur métier en état de formulaire.
 * Session expirée → redirection vers la connexion ; erreur inconnue → relancée (page d'erreur).
 */
export function toErrorState(error: unknown, values: Record<string, string> = {}): FormState {
  unstable_rethrow(error);
  if (error instanceof UnauthorizedError) redirect("/connexion?expired=1");
  if (error instanceof ValidationError) {
    return errorState(error.message, values, firstFieldErrors(error.fieldErrors));
  }
  if (
    error instanceof ConflictError ||
    error instanceof ForbiddenError ||
    error instanceof NotFoundError ||
    error instanceof UpstreamError ||
    error instanceof DomainError
  ) {
    return errorState(error.message, values);
  }
  throw error;
}
