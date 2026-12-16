import "server-only";

import type {
  AuthGateway,
  AuthSession,
  Credentials,
  EmailConfirmation,
  PasswordReset,
  Registration,
} from "@/domain/auth/auth-gateway";
import { ValidationError } from "@/domain/shared/errors";
import type { User } from "@/domain/users/user";
import { apiRequest } from "./api-client";
import { authResponseSchema, userSchema } from "./schemas";

/** ASP.NET Identity renvoie des codes d'erreur (DuplicateEmail, PasswordRequiresUpper…) : on les rattache aux champs du formulaire. */
export function mapIdentityFieldKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower.includes("username")) return "userName";
  if (lower.includes("email")) return "email";
  // « passwordRequiresUpper » (inscription) et « newPassword » (réinitialisation) : même champ « password » du formulaire.
  if (lower.includes("password")) return "password";
  return key;
}

function remapFieldErrors(error: ValidationError): ValidationError {
  const remapped: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const field = mapIdentityFieldKey(key);
    remapped[field] = [...(remapped[field] ?? []), ...messages];
  }
  return new ValidationError(error.message, remapped);
}

export class HttpAuthGateway implements AuthGateway {
  login(credentials: Credentials): Promise<AuthSession> {
    return apiRequest({
      method: "POST",
      path: "/auth/login",
      json: credentials,
      schema: authResponseSchema,
    });
  }

  async register(registration: Registration): Promise<AuthSession> {
    try {
      return await apiRequest({
        method: "POST",
        path: "/auth/register",
        json: registration,
        schema: authResponseSchema,
      });
    } catch (error) {
      throw error instanceof ValidationError ? remapFieldErrors(error) : error;
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    await apiRequest({ method: "POST", path: "/auth/forgot-password", json: { email } });
  }

  async resetPassword(reset: PasswordReset): Promise<void> {
    try {
      await apiRequest({ method: "POST", path: "/auth/reset-password", json: reset });
    } catch (error) {
      // 400 sans champ : lien invalide ou expiré (message de l'API) ; 400 sur `newPassword` : mot de passe trop faible.
      throw error instanceof ValidationError ? remapFieldErrors(error) : error;
    }
  }

  getCurrentUser(token: string): Promise<User> {
    return apiRequest({ path: "/auth/me", token, schema: userSchema });
  }

  async confirmEmail(confirmation: EmailConfirmation): Promise<void> {
    // 400 « Ce lien est invalide ou a expiré » : une ValidationError sans champ, dont le message est affiché tel quel
    await apiRequest({ method: "POST", path: "/auth/confirm-email", json: confirmation });
  }

  async resendConfirmation(token: string): Promise<void> {
    await apiRequest({ method: "POST", path: "/auth/resend-confirmation", token });
  }

  async logoutEverywhere(token: string): Promise<void> {
    await apiRequest({ method: "POST", path: "/auth/logout-all", token });
  }
}
