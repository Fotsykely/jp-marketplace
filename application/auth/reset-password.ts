import type { AuthGateway, PasswordReset } from "@/domain/auth/auth-gateway";

export class ResetPasswordUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(reset: PasswordReset): Promise<void> {
    return this.auth.resetPassword(reset);
  }
}
