import {
  ConflictError,
  DomainError,
  EmailNotConfirmedError,
  ForbiddenError,
  NotFoundError,
  PhoneRequiredError,
  TooManyRequestsError,
  UnauthorizedError,
  UpstreamError,
  UserNameRequiredError,
  ValidationError,
} from "@/domain/shared/errors";

/** Corps d'erreur de l'API : ProblemDetails (RFC 7807) ou ValidationProblemDetails (`errors`). */
export type ProblemDetails = {
  title?: unknown;
  detail?: unknown;
  errors?: unknown;
  /** Identifiant stable de certains refus métier (réservation, téléphone) : le message affiché est celui du front. */
  code?: unknown;
  /** Avec le code « username_required » : le pseudo que l'API propose à une personne nouvelle. */
  suggestedUserName?: unknown;
};

/** Refus métier de l'API identifiés par `code`, affichés avec les mots du front (l'API vouvoie, l'interface tutoie). */
const CONFLICT_MESSAGES: Record<string, string> = {
  username_required: "Choisis un pseudo pour finir de créer ton compte.",
  email_not_confirmed:
    "Confirme ton adresse e-mail pour continuer : un lien t'a été envoyé à l'inscription. Tu peux en demander un nouveau dans « Sécurité ».",
  phone_required: "Ajoute ton numéro de téléphone pour continuer : il sera communiqué à l'autre personne une fois l'article réservé.",
  other_phone_missing: "L'autre personne n'a pas encore renseigné son numéro de téléphone : impossible de continuer pour le moment.",
  too_many_reservations:
    "Tu as déjà le maximum de réservations en cours. Annules-en une, ou attends la remise, pour en faire une nouvelle.",
  buyer_too_many_reservations:
    "Cet acheteur a déjà atteint sa limite de réservations en cours : tu ne peux pas accepter son offre pour le moment.",
};

const TOO_MANY_REQUESTS = "Un e-mail vient d'être envoyé. Patiente deux minutes avant d'en demander un autre.";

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
    case 409: {
      const code = asText(problem?.code);
      const message = (code && CONFLICT_MESSAGES[code]) || title || "Cette action n'est plus possible dans l'état actuel.";
      if (code === "phone_required") return new PhoneRequiredError(message);
      if (code === "email_not_confirmed") return new EmailNotConfirmedError(message);
      if (code === "username_required") return new UserNameRequiredError(message, asText(problem?.suggestedUserName) ?? "");
      return new ConflictError(message);
    }
    case 429:
      return new TooManyRequestsError(TOO_MANY_REQUESTS);
    default:
      return new UpstreamError(SERVICE_UNAVAILABLE);
  }
}

export { SERVICE_UNAVAILABLE };
