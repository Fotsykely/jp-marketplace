/** Un champ de texte renvoie `\n`, alors qu'une valeur enregistrée par un formulaire peut contenir `\r\n`. */
const normalize = (value: string) => value.replace(/\r\n?/g, "\n");

/**
 * Le formulaire diffère-t-il de ses valeurs de départ ? Un champ absent vaut une chaîne vide : c'est le cas d'un
 * `<select>` resté sur son choix désactivé (« Choisis… »), que le navigateur n'envoie pas.
 */
export function hasUnsavedChanges(
  names: readonly string[],
  initial: Readonly<Record<string, string | undefined>>,
  current: FormData,
): boolean {
  return names.some((name) => normalize(String(current.get(name) ?? "")) !== normalize(initial[name] ?? ""));
}
