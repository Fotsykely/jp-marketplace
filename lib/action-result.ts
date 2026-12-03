import { toErrorState } from "@/lib/form-state";

/** Résultat des actions appelées directement depuis un composant client (sans <form>). */
export type ActionResult = { ok: true } | { ok: false; message: string };

export const ACTION_OK: ActionResult = { ok: true };

/** Traduit une erreur métier en résultat d'action (session expirée → redirection, erreur inconnue → relancée). */
export function toActionResult(error: unknown): ActionResult {
  const state = toErrorState(error);
  return { ok: false, message: state.status === "error" ? state.message : "Une erreur est survenue." };
}
