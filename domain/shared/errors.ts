/** Erreurs métier typées. La couche présentation les traduit en un seul endroit (lib/action-result.ts). */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** Entrée invalide. `fieldErrors` associe un nom de champ du formulaire à ses messages. */
export class ValidationError extends DomainError {
  constructor(
    message: string,
    readonly fieldErrors: Readonly<Record<string, readonly string[]>> = {},
  ) {
    super(message);
  }
}

export class NotFoundError extends DomainError {}
export class ConflictError extends DomainError {}

/** L'action demande un numéro de téléphone que la personne n'a pas encore donné (409 « phone_required » de l'API). */
export class PhoneRequiredError extends ConflictError {}
/** L'action demande une adresse e-mail confirmée (409 « email_not_confirmed » de l'API). */
export class EmailNotConfirmedError extends ConflictError {}
/** Trop de demandes d'affilée (429) : par exemple un deuxième e-mail de confirmation avant 2 minutes. */
export class TooManyRequestsError extends DomainError {}
export class ForbiddenError extends DomainError {}

/** Pas de session, expirée (le JWT de l'API vit 7 jours, sans refresh) ou révoquée (changement de mot de passe, « se déconnecter partout »). */
export class UnauthorizedError extends DomainError {}

/** L'API est injoignable ou a répondu hors contrat (5xx, JSON inattendu). */
export class UpstreamError extends DomainError {}
