import { redirect } from "next/navigation";
import { connection, type NextRequest } from "next/server";

import { signInWithGoogleCode } from "@/infrastructure/container/auth";
import { consumeOAuthState, writePendingSignup } from "@/infrastructure/google/flow-cookies";
import { safeEqual } from "@/infrastructure/google/oauth-flow";
import { writeSession } from "@/infrastructure/session/cookie-session";
import { safeRedirectPath } from "@/lib/safe-redirect";

const FAILED = "/connexion?error=google";

/**
 * Retour de Google. On ne fait confiance à rien de ce qui arrive dans l'adresse tant que le `state` ne correspond pas
 * à celui gardé dans le cookie : sans cela, n'importe qui pourrait faire ouvrir à quelqu'un une session choisie par lui.
 */
export async function GET(request: NextRequest) {
  await connection(); // jamais prérendu : tout dépend de la requête (code, state, cookie)

  // Lu et effacé d'un coup : un `state` ne sert qu'une fois, qu'il aboutisse ou non
  const saved = await consumeOAuthState();
  const params = request.nextUrl.searchParams;

  // La personne a cliqué « Annuler » chez Google : ce n'est pas une panne
  if (params.get("error") === "access_denied") redirect("/connexion?error=google_cancelled");

  const code = params.get("code");
  const state = params.get("state");
  if (!signInWithGoogleCode || !saved || !code || !state || !safeEqual(state, saved.state)) redirect(FAILED);

  let result;
  try {
    result = await signInWithGoogleCode.execute({ code, codeVerifier: saved.verifier });
  } catch {
    redirect(FAILED);
  }

  const next = safeRedirectPath(saved.next);
  if (result.outcome.status === "signed-in") {
    await writeSession(result.outcome.session.accessToken, result.outcome.session.expiresAt);
    redirect(next);
  }

  // Personne que l'API ne connaît pas : le jeton attend côté serveur pendant qu'elle choisit son pseudo
  await writePendingSignup({
    idToken: result.idToken,
    suggestedUserName: result.outcome.suggestedUserName,
    next,
  });
  redirect("/inscription/google");
}
