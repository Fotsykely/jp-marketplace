"use server";

import { redirect } from "next/navigation";

import { UnauthorizedError } from "@/domain/shared/errors";
import {
  confirmEmail,
  login,
  logoutEverywhere,
  register,
  requestPasswordReset,
  resendConfirmation,
  resetPassword,
} from "@/infrastructure/container/auth";
import { clearSession, writeSession } from "@/infrastructure/session/cookie-session";
import { requireSession } from "@/lib/current-user";
import {
  errorState,
  formValues,
  toErrorState,
  zodFieldErrors,
  type FormState,
} from "@/lib/form-state";
import { safeRedirectPath } from "@/lib/safe-redirect";
import {
  accountLinkSchema,
  forgotPasswordSchema,
  INVALID_CONFIRMATION_LINK_MESSAGE,
  INVALID_RESET_LINK_MESSAGE,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "./schemas";

const INVALID_FIELDS_MESSAGE = "Vérifie les champs signalés.";
const SECURITY_PATH = "/compte/securite";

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

/**
 * « Mot de passe oublié ? » : même réponse que l'adresse ait un compte ou non (l'API ne dit rien non plus),
 * pour que ce formulaire ne serve pas à savoir qui est inscrit.
 */
export async function forgotPasswordAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return errorState(INVALID_FIELDS_MESSAGE, values, zodFieldErrors(parsed.error));

  try {
    await requestPasswordReset.execute(parsed.data.email);
  } catch (error) {
    return toErrorState(error, values);
  }
  return { status: "success" };
}

/** Nouveau mot de passe avec le lien de l'e-mail. L'API coupe toutes les sessions : on renvoie vers la connexion. */
export async function resetPasswordAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    uid: formData.get("uid"),
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors(parsed.error);
    // Un lien abîmé (uid ou jeton) n'est pas une erreur de champ : aucun champ du formulaire à corriger.
    if (fieldErrors.uid || fieldErrors.token) return errorState(INVALID_RESET_LINK_MESSAGE);
    return errorState(INVALID_FIELDS_MESSAGE, {}, fieldErrors);
  }

  try {
    await resetPassword.execute({
      userId: parsed.data.uid,
      token: parsed.data.token,
      newPassword: parsed.data.password,
    });
  } catch (error) {
    return toErrorState(error);
  }

  redirect("/connexion?reset=1");
}

/**
 * Le bouton de la page du lien de confirmation. C'est une action, pas un effet du simple affichage de la page :
 * un lien n'a pas d'effet de bord tant que la personne n'a pas cliqué (aperçus de messagerie, antivirus…).
 * Sans connexion exigée : le lien est la preuve, et on l'ouvre souvent depuis un autre appareil.
 */
export async function confirmEmailAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = accountLinkSchema.safeParse({ uid: formData.get("uid"), token: formData.get("token") });
  if (!parsed.success) return errorState(INVALID_CONFIRMATION_LINK_MESSAGE);

  try {
    await confirmEmail.execute({ userId: parsed.data.uid, token: parsed.data.token });
  } catch (error) {
    return toErrorState(error);
  }
  return { status: "success" };
}

/** « Renvoyer l'e-mail de confirmation » (page Sécurité). L'API limite à un e-mail toutes les 2 minutes. */
export async function resendConfirmationAction(): Promise<FormState> {
  const { token } = await requireSession(SECURITY_PATH);
  try {
    await resendConfirmation.execute(token);
  } catch (error) {
    return toErrorState(error);
  }
  return { status: "success", message: "E-mail envoyé. Pense à regarder tes courriers indésirables." };
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}

/**
 * « Se déconnecter de tous les appareils » : l'API révoque toutes les sessions du compte, celle-ci comprise.
 * On efface ensuite notre cookie (il ne vaut plus rien) et on renvoie vers la connexion.
 */
export async function logoutEverywhereAction(): Promise<FormState> {
  const { token } = await requireSession(SECURITY_PATH);
  try {
    await logoutEverywhere.execute(token);
  } catch (error) {
    return toErrorState(error);
  }

  await clearSession();
  redirect("/connexion");
}
