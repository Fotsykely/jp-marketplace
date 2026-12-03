import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { UnauthorizedError } from "@/domain/shared/errors";
import type { User } from "@/domain/users/user";
import { getCurrentUser } from "@/infrastructure/container/auth";
import { readSessionToken } from "@/infrastructure/session/cookie-session";

export type Session = { token: string; user: User };

/** Session de la requête en cours, ou `null` (pas de cookie, ou jeton expiré/refusé par l'API). Un seul appel API par requête. */
export const getSession = cache(async (): Promise<Session | null> => {
  const token = await readSessionToken();
  if (!token) return null;
  try {
    return { token, user: await getCurrentUser.execute(token) };
  } catch (error) {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }
});

/** Pour les pages et actions réservées aux connectés : redirige vers la connexion, puis revient sur `nextPath`. */
export async function requireSession(nextPath: string): Promise<Session> {
  const session = await getSession();
  if (session) return session;
  const expired = (await readSessionToken()) !== null;
  const params = new URLSearchParams({ next: nextPath });
  if (expired) params.set("expired", "1");
  redirect(`/connexion?${params.toString()}`);
}
