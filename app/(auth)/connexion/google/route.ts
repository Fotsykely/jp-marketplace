import { redirect } from "next/navigation";
import { connection, type NextRequest } from "next/server";

import { googleOAuth } from "@/infrastructure/container/auth";
import { writeOAuthState } from "@/infrastructure/google/flow-cookies";
import { createPkce, createState } from "@/infrastructure/google/oauth-flow";
import { safeRedirectPath } from "@/lib/safe-redirect";

/**
 * Début de « Continuer avec Google » : on retient de quoi reconnaître le retour (`state`, clé PKCE, page de destination)
 * dans un cookie httpOnly de 10 minutes, puis on envoie la personne chez Google.
 */
export async function GET(request: NextRequest) {
  // Sans cela, Next prérend ce handler au build : la redirection (vers /connexion si Google n'est pas configuré à ce moment-là)
  // serait figée dans le résultat, et aucun cookie ne serait posé. Chaque clic doit être traité à la demande.
  await connection();

  if (!googleOAuth) redirect("/connexion");

  const next = safeRedirectPath(request.nextUrl.searchParams.get("next"));
  const state = createState();
  const { verifier, challenge } = createPkce();
  await writeOAuthState({ state, verifier, next });

  redirect(googleOAuth.authorizationUrl({ state, codeChallenge: challenge }));
}
