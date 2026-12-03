import "server-only";

import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "./session-cookie-name";

/**
 * Le JWT de l'API reste côté serveur dans un cookie httpOnly : jamais lisible par le JavaScript du navigateur.
 * Écrire ou supprimer le cookie n'est possible que dans une Server Action ou un Route Handler.
 */
export async function readSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function writeSession(accessToken: string, expiresAt: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
