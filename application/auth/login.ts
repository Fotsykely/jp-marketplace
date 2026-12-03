import type { AuthGateway, AuthSession, Credentials } from "@/domain/auth/auth-gateway";

export class LoginUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(credentials: Credentials): Promise<AuthSession> {
    return this.auth.login(credentials);
  }
}
