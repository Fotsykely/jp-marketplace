import { toast } from "sonner";

import type { FormState } from "@/lib/form-state";

type FormAction = (previous: FormState, formData: FormData) => Promise<FormState>;

/**
 * Affiche le toast de succès dès que l'action serveur répond.
 *
 * Un `useEffect` sur l'état ne suffit pas : la revalidation remplace souvent le formulaire
 * lui-même (offre acceptée, réservation annulée, offre envoyée…). Il est alors démonté avant
 * que l'effet ne s'exécute, et le toast n'apparaît jamais. `toast()` écrit dans un store global
 * et le `<Toaster>` du layout survit à la navigation : l'appeler ici est indépendant du cycle
 * de vie du formulaire.
 */
export function withSuccessToast(action: FormAction): FormAction {
  return async (previous, formData) => {
    const next = await action(previous, formData);
    if (next.status === "success" && next.message) toast.success(next.message);
    return next;
  };
}
