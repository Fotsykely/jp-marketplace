import "server-only";

import { z } from "zod";

const envSchema = z.object({
  API_BASE_URL: z.url().default("http://localhost:5088"),
  SITE_URL: z.url().default("http://localhost:3000"),
});

export type AppConfig = {
  /** Origine de l'API, sans slash final. */
  apiBaseUrl: string;
  siteUrl: string;
};

let cached: AppConfig | undefined;

/** Seul endroit qui lit `process.env` côté serveur. Échoue tôt avec un message clair si l'URL est invalide. */
export function getConfig(): AppConfig {
  if (cached) return cached;
  const env = envSchema.parse({
    API_BASE_URL: process.env.API_BASE_URL || undefined,
    SITE_URL: process.env.SITE_URL || undefined,
  });
  cached = {
    apiBaseUrl: env.API_BASE_URL.replace(/\/+$/, ""),
    siteUrl: env.SITE_URL.replace(/\/+$/, ""),
  };
  return cached;
}
