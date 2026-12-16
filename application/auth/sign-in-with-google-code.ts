import type { AuthGateway, GoogleSignInOutcome } from "@/domain/auth/auth-gateway";
import type { GoogleOAuth } from "@/domain/auth/google-oauth";

export type GoogleCodeSignIn = {
  /** Gardé pour la suite quand l'API demande un pseudo : on le lui redonnera avec le pseudo choisi. */
  idToken: string;
  outcome: GoogleSignInOutcome;
};

/** Au retour de Google : échange le code contre le jeton d'identité, puis le présente à l'API. */
export class SignInWithGoogleCodeUseCase {
  constructor(
    private readonly oauth: GoogleOAuth,
    private readonly auth: AuthGateway,
  ) {}

  async execute(input: { code: string; codeVerifier: string }): Promise<GoogleCodeSignIn> {
    const idToken = await this.oauth.exchangeCode(input);
    return { idToken, outcome: await this.auth.signInWithGoogle({ idToken }) };
  }
}
