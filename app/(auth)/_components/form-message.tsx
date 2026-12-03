import type { FormState } from "@/lib/form-state";

/** Message global d'un formulaire (erreur métier) ; les erreurs de champ sont affichées sous chaque champ. */
export function FormMessage({ state }: { state: FormState }) {
  if (state.status !== "error") return null;
  return (
    <p role="alert" className="border-2 border-danger bg-paper p-3 text-sm font-bold text-danger">
      {state.message}
    </p>
  );
}
