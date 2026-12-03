import type { AuthGateway, AuthSession, Registration } from "@/domain/auth/auth-gateway";

export class RegisterUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(registration: Registration): Promise<AuthSession> {
    return this.auth.register(registration);
  }
}
