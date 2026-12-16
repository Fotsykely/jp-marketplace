/** Étapes qui mènent à un formulaire (connexion, première boutique) : y revenir ramènerait aussitôt au formulaire. */
const STEP_PATHS = ["/connexion", "/inscription", "/bienvenue", "/compte/boutiques/nouvelle"];

/**
 * La page précédente est-elle une bonne destination pour « Annuler » ? Non si elle est inconnue, sur un autre site,
 * si c'est la même page, ou une simple étape vers elle.
 */
export function isReturnablePage(previousUrl: string | null | undefined, currentUrl: string): boolean {
  if (!previousUrl || !URL.canParse(previousUrl)) return false;
  const previous = new URL(previousUrl);
  const current = new URL(currentUrl);
  return (
    previous.origin === current.origin &&
    previous.pathname !== current.pathname &&
    !STEP_PATHS.includes(previous.pathname)
  );
}

/** Extrait de la Navigation API, absente des types de TypeScript 5.9 et de certains navigateurs. */
type NavigationHistory = {
  currentEntry: { index: number } | null;
  entries(): readonly { url: string | null }[];
};

/** Adresse de l'entrée précédente de l'historique, si le navigateur sait la donner (jamais celle d'un autre site). */
export function readPreviousUrl(): string | null {
  const { navigation } = window as Window & { navigation?: NavigationHistory };
  const index = navigation?.currentEntry?.index ?? 0;
  return index > 0 ? (navigation?.entries()[index - 1]?.url ?? null) : null;
}
