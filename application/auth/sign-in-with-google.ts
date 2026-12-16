import type { AuthGateway, GoogleSignInInput, GoogleSignInOutcome } from "@/domain/auth/auth-gateway";

/** Donne le jeton d'identité à l'API (avec le pseudo choisi, s'il y en a un) : elle seule décide de qui est la personne. */
export class SignInWithGoogleUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(input: GoogleSignInInput): Promise<GoogleSignInOutcome> {
    return this.auth.signInWithGoogle(input);
  }
}
