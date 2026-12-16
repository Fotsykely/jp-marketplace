import type { AuthGateway, EmailConfirmation } from "@/domain/auth/auth-gateway";

export class ConfirmEmailUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(confirmation: EmailConfirmation): Promise<void> {
    return this.auth.confirmEmail(confirmation);
  }
}
