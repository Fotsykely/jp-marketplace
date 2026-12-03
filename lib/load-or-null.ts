import { unstable_rethrow } from "next/navigation";

/**
 * Charge une donnée publique facultative lue via une fonction `'use cache'`.
 *
 * Une erreur levée dans une fonction `'use cache'` traverse la frontière du cache sous la forme d'une `Error`
 * générique : en production, la classe et le message sont effacés et seul `digest` survit (Next journalise
 * l'erreur d'origine côté serveur). Un `instanceof UpstreamError` ne peut donc pas y fonctionner : toute erreur
 * se lit comme « donnée indisponible ». Les erreurs de contrôle de flux de Next (redirect, notFound, rendu dynamique)
 * sont relancées pour ne pas casser le rendu.
 */
export async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
