import type { SlugAvailability } from "@/domain/shops/shop";
import { describeSlugProblem, validateSlug } from "@/domain/shops/shop-rules";

/** Réponse de l'API pour un slug précis ; `availability` est `null` quand l'API n'a pas pu répondre. */
export type CheckedSlug = { slug: string; availability: SlugAvailability | null };

export type SlugStatus =
  | { kind: "empty" }
  | { kind: "invalid"; message: string }
  | { kind: "checking" }
  | { kind: "unknown" }
  | { kind: "available" }
  | { kind: "unavailable"; message: string; suggestion: string | null };

/**
 * Ce qu'affiche le champ « adresse » : les règles de forme se jugent tout de suite, sur place ;
 * seule l'unicité attend la réponse de l'API. Une réponse qui date d'un autre slug est ignorée.
 */
export function deriveSlugStatus(slug: string, checked: CheckedSlug | null): SlugStatus {
  if (slug === "") return { kind: "empty" };

  const problem = validateSlug(slug);
  if (problem) return { kind: "invalid", message: describeSlugProblem(problem) };

  if (checked?.slug !== slug) return { kind: "checking" };
  if (!checked.availability) return { kind: "unknown" };
  if (checked.availability.available) return { kind: "available" };

  return {
    kind: "unavailable",
    message: describeSlugProblem(checked.availability.reason ?? "Taken"),
    suggestion: checked.availability.suggestion,
  };
}
