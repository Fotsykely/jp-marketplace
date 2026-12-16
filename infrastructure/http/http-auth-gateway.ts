import "server-only";

import type { AuthGateway, AuthSession, Credentials, Registration } from "@/domain/auth/auth-gateway";
import { ValidationError } from "@/domain/shared/errors";
import type { User } from "@/domain/users/user";
import { apiRequest } from "./api-client";
import { authResponseSchema, userSchema } from "./schemas";

/** ASP.NET Identity renvoie des codes d'erreur (DuplicateEmail, PasswordRequiresUpper…) : on les rattache aux champs du formulaire. */
export function mapIdentityFieldKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower.includes("username")) return "userName";
  if (lower.includes("email")) return "email";
  if (lower.startsWith("password")) return "password";
  return key;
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
      if (!(error instanceof ValidationError)) throw error;
      const remapped: Record<string, string[]> = {};
      for (const [key, messages] of Object.entries(error.fieldErrors)) {
        const field = mapIdentityFieldKey(key);
        remapped[field] = [...(remapped[field] ?? []), ...messages];
      }
      throw new ValidationError(error.message, remapped);
    }
  }

  getCurrentUser(token: string): Promise<User> {
    return apiRequest({ path: "/auth/me", token, schema: userSchema });
  }

  async logoutEverywhere(token: string): Promise<void> {
    await apiRequest({ method: "POST", path: "/auth/logout-all", token });
  }
}
