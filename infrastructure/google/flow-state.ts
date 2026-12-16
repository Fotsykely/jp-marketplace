import { z } from "zod";

/** Ce que l'on garde le temps d'un aller-retour chez Google (cookie httpOnly de 10 minutes). */
export const oauthStateSchema = z.object({
  state: z.string().min(16),
  /** La clé PKCE, dont Google a reçu l'empreinte. */
  verifier: z.string().min(43),
  /** Où renvoyer la personne ensuite (chemin interne déjà validé). */
  next: z.string(),
});
export type OAuthState = z.infer<typeof oauthStateSchema>;

/** Une personne nouvelle qui choisit son pseudo : le jeton d'identité attend ici, côté serveur, le temps de la saisie. */
export const pendingSignupSchema = z.object({
  idToken: z.string().min(1),
  suggestedUserName: z.string(),
  next: z.string(),
});
export type PendingSignup = z.infer<typeof pendingSignupSchema>;

/** Un cookie absent, tronqué ou trafiqué donne `null`, jamais une exception. */
export function parseFlowCookie<T>(schema: z.ZodType<T>, raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
