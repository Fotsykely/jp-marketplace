import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  UpstreamError,
  ValidationError,
} from "@/domain/shared/errors";

/** Corps d'erreur de l'API : ProblemDetails (RFC 7807) ou ValidationProblemDetails (`errors`). */
export type ProblemDetails = {
  title?: unknown;
  detail?: unknown;
  errors?: unknown;
};

const SERVICE_UNAVAILABLE = "Le service est momentanément indisponible. Réessaie dans un instant.";

function asText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

/** `Title` → `title`, `$.price` → `price` : les clés suivent les noms des champs de formulaire. */
export function normalizeFieldKey(key: string): string {
  const withoutPath = key.replace(/^\$\.?/, "");
  return withoutPath.charAt(0).toLowerCase() + withoutPath.slice(1);
}

export function normalizeFieldErrors(errors: unknown): Record<string, string[]> {
  if (typeof errors !== "object" || errors === null) return {};
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(errors)) {
    const messages = Array.isArray(value) ? value.filter((m): m is string => typeof m === "string") : [];
    if (messages.length === 0) continue;
    const field = normalizeFieldKey(key);
    result[field] = [...(result[field] ?? []), ...messages];
  }
  return result;
}

/** Traduit une réponse d'erreur HTTP de l'API en erreur métier typée (un seul endroit). */
export function mapProblemToDomainError(status: number, problem?: ProblemDetails): DomainError {
  const title = asText(problem?.title);

  switch (status) {
    case 400: {
      const fieldErrors = normalizeFieldErrors(problem?.errors);
      const firstMessage = Object.values(fieldErrors)[0]?.[0];
      return new ValidationError(firstMessage ?? title ?? "Les données saisies sont invalides.", fieldErrors);
    }
    case 401:
      return new UnauthorizedError(title ?? "Ta session a expiré. Reconnecte-toi.");
    case 403:
      return new ForbiddenError(title ?? "Tu n'as pas le droit d'effectuer cette action.");
    case 404:
      return new NotFoundError(title ?? "Ressource introuvable.");
    case 409:
      return new ConflictError(title ?? "Cette action n'est plus possible dans l'état actuel.");
    default:
      return new UpstreamError(SERVICE_UNAVAILABLE);
  }
}

export { SERVICE_UNAVAILABLE };
