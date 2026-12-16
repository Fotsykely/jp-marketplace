import "server-only";

import { z } from "zod";

const envSchema = z.object({
  API_BASE_URL: z.url().default("http://localhost:5088"),
  SITE_URL: z.url().default("http://localhost:3000"),
});

export type GoogleConfig = {
  clientId: string;
  /** Reste sur ce serveur : jamais envoyé au navigateur, ni à l'API. */
  clientSecret: string;
  /** À déclarer à l'identique dans la Google Cloud Console (« URI de redirection autorisés »). */
  redirectUri: string;
};

export type AppConfig = {
  /** Origine de l'API, sans slash final. */
  apiBaseUrl: string;
  siteUrl: string;
  /** Null tant que GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET ne sont pas tous les deux renseignés : le bouton Google est alors masqué. */
  google: GoogleConfig | null;
};

/** « Continuer avec Google » est facultatif : sans les deux valeurs, la fonction est simplement absente (et le build passe). */
export function readGoogleConfig(
  env: { GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string },
  siteUrl: string,
): GoogleConfig | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    if (clientId || clientSecret) {
      console.warn("Connexion Google désactivée : GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET doivent être renseignés ensemble.");
    }
    return null;
  }
  return { clientId, clientSecret, redirectUri: `${siteUrl}/connexion/google/callback` };
}

let cached: AppConfig | undefined;

/** Seul endroit qui lit `process.env` côté serveur. Échoue tôt avec un message clair si l'URL est invalide. */
export function getConfig(): AppConfig {
  if (cached) return cached;
  const env = envSchema.parse({
    API_BASE_URL: process.env.API_BASE_URL || undefined,
    SITE_URL: process.env.SITE_URL || undefined,
  });
  const siteUrl = env.SITE_URL.replace(/\/+$/, "");
  cached = {
    apiBaseUrl: env.API_BASE_URL.replace(/\/+$/, ""),
    siteUrl,
    google: readGoogleConfig(
      { GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET },
      siteUrl,
    ),
  };
  return cached;
}
