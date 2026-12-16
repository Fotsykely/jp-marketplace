import type { AuthGateway } from "@/domain/auth/auth-gateway";

export class LogoutEverywhereUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(token: string): Promise<void> {
    return this.auth.logoutEverywhere(token);
  }
}
