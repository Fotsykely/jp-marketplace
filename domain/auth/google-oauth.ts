/**
 * Le dialogue avec Google pour « Continuer avec Google » : flux « authorization code + PKCE », mené côté serveur Next.
 * Le secret du client Google ne quitte jamais ce serveur ; l'API reçoit seulement le jeton d'identité et le vérifie.
 */
export interface GoogleOAuth {
  /** L'adresse de la page Google où envoyer la personne. `state` et `codeChallenge` sont à retrouver au retour. */
  authorizationUrl(input: { state: string; codeChallenge: string }): string;
  /** Échange le code reçu au retour contre le jeton d'identité. */
  exchangeCode(input: { code: string; codeVerifier: string }): Promise<string>;
}
