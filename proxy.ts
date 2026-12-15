import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE_NAME } from "@/infrastructure/session/session-cookie-name";

/**
 * Redirection optimiste : sans cookie de session, on renvoie vers la connexion avant même de rendre la page.
 * Ce n'est PAS la sécurité : chaque page et chaque Server Action revérifie la session et la propriété de la ressource.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) return NextResponse.next();

  const loginUrl = new URL("/connexion", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/vendre", "/bienvenue", "/compte/:path*", "/articles/:id/modifier"],
};
