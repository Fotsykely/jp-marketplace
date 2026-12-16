import type { AuthGateway } from "@/domain/auth/auth-gateway";

export class RequestPasswordResetUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(email: string): Promise<void> {
    return this.auth.requestPasswordReset(email);
  }
}
