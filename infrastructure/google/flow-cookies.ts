import "server-only";

import { cookies } from "next/headers";

import {
  oauthStateSchema,
  parseFlowCookie,
  pendingSignupSchema,
  type OAuthState,
  type PendingSignup,
} from "./flow-state";

const TEN_MINUTES = 10 * 60;

/** Chaque cookie n'est envoyé qu'aux adresses qui en ont besoin, et jamais lisible par le JavaScript du navigateur. */
const OAUTH = { name: "jp_google_oauth", path: "/connexion/google" } as const;
const PENDING = { name: "jp_google_pending", path: "/inscription/google" } as const;

const attributes = (path: string) =>
  ({
    httpOnly: true,
    // « lax » : le retour de Google est une navigation de premier niveau, le cookie doit l'accompagner
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path,
  }) as const;

async function write(cookie: { name: string; path: string }, value: unknown): Promise<void> {
  (await cookies()).set(cookie.name, JSON.stringify(value), { ...attributes(cookie.path), maxAge: TEN_MINUTES });
}

async function remove(cookie: { name: string; path: string }): Promise<void> {
  (await cookies()).set(cookie.name, "", { ...attributes(cookie.path), maxAge: 0 });
}

export function writeOAuthState(data: OAuthState): Promise<void> {
  return write(OAUTH, data);
}

/** Lit puis efface : un `state` ne sert qu'une fois. À appeler depuis un Route Handler ou une Server Action. */
export async function consumeOAuthState(): Promise<OAuthState | null> {
  const raw = (await cookies()).get(OAUTH.name)?.value;
  await remove(OAUTH);
  return parseFlowCookie(oauthStateSchema, raw);
}

export function writePendingSignup(data: PendingSignup): Promise<void> {
  return write(PENDING, data);
}

export async function readPendingSignup(): Promise<PendingSignup | null> {
  return parseFlowCookie(pendingSignupSchema, (await cookies()).get(PENDING.name)?.value);
}

export function clearPendingSignup(): Promise<void> {
  return remove(PENDING);
}
