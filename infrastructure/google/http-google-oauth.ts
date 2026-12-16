import "server-only";

import { z } from "zod";

import type { GoogleOAuth } from "@/domain/auth/google-oauth";
import { GoogleOAuthError } from "@/domain/shared/errors";
import type { GoogleConfig } from "@/infrastructure/config";

const AUTHORIZATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

const tokenResponseSchema = z.object({ id_token: z.string().min(1) });

export class HttpGoogleOAuth implements GoogleOAuth {
  constructor(private readonly config: GoogleConfig) {}

  authorizationUrl({ state, codeChallenge }: { state: string; codeChallenge: string }): string {
    const url = new URL(AUTHORIZATION_ENDPOINT);
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: "code",
      // Identité et adresse : rien d'autre (pas d'accès à Gmail, Drive…)
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      // Laisse choisir le compte Google, même quand un seul est connecté dans ce navigateur
      prompt: "select_account",
    }).toString();
    return url.toString();
  }

  async exchangeCode({ code, codeVerifier }: { code: string; codeVerifier: string }): Promise<string> {
    let response: Response;
    try {
      response = await fetch(TOKEN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
        body: new URLSearchParams({
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          code,
          code_verifier: codeVerifier,
          grant_type: "authorization_code",
          redirect_uri: this.config.redirectUri,
        }),
        cache: "no-store",
      });
    } catch {
      throw new GoogleOAuthError("Google ne répond pas.");
    }

    // Jamais le corps de la réponse dans l'erreur ni dans les journaux : seulement le statut
    if (!response.ok) throw new GoogleOAuthError(`Google a refusé l'échange du code (${response.status}).`);

    const parsed = tokenResponseSchema.safeParse(await response.json().catch(() => undefined));
    if (!parsed.success) throw new GoogleOAuthError("Google n'a pas renvoyé de jeton d'identité.");
    return parsed.data.id_token;
  }
}
