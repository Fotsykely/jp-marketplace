import type { AuthGateway } from "@/domain/auth/auth-gateway";

export class ResendConfirmationUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(token: string): Promise<void> {
    return this.auth.resendConfirmation(token);
  }
}
