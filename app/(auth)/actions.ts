"use server";

import { redirect } from "next/navigation";

import { UnauthorizedError } from "@/domain/shared/errors";
import { login, register } from "@/infrastructure/container/auth";
import { clearSession, writeSession } from "@/infrastructure/session/cookie-session";
import {
  errorState,
  formValues,
  toErrorState,
  zodFieldErrors,
  type FormState,
} from "@/lib/form-state";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { loginSchema, registerSchema } from "./schemas";

const INVALID_FIELDS_MESSAGE = "Vérifie les champs signalés.";

function nextPathFrom(formData: FormData): string {
  const next = formData.get("next");
  return safeRedirectPath(typeof next === "string" ? next : null);
}

export async function loginAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["login", "next"]);
  const parsed = loginSchema.safeParse({
    login: formData.get("login"),
    password: formData.get("password"),
  });
  if (!parsed.success) return errorState(INVALID_FIELDS_MESSAGE, values, zodFieldErrors(parsed.error));

  let session;
  try {
    session = await login.execute(parsed.data);
  } catch (error) {
    // L'API répond 401 « Identifiants invalides. » : ici ce n'est pas une session expirée.
    if (error instanceof UnauthorizedError) return errorState("Identifiants invalides.", values);
    return toErrorState(error, values);
  }

  await writeSession(session.accessToken, session.expiresAt);
  redirect(nextPathFrom(formData));
}

export async function registerAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["userName", "email", "city", "next"]);
  const parsed = registerSchema.safeParse({
    userName: formData.get("userName"),
    email: formData.get("email"),
    password: formData.get("password"),
    city: formData.get("city") ?? "",
  });
  if (!parsed.success) return errorState(INVALID_FIELDS_MESSAGE, values, zodFieldErrors(parsed.error));

  let session;
  try {
    session = await register.execute(parsed.data);
  } catch (error) {
    return toErrorState(error, values);
  }

  await writeSession(session.accessToken, session.expiresAt);
  // Un compte neuf n'a pas de boutique : on lui propose d'en ouvrir une avant de le renvoyer d'où il venait.
  const next = nextPathFrom(formData);
  redirect(next === "/" ? "/bienvenue" : `/bienvenue?next=${encodeURIComponent(next)}`);
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
