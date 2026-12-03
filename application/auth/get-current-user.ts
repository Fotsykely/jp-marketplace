import type { AuthGateway } from "@/domain/auth/auth-gateway";
import type { User } from "@/domain/users/user";

export class GetCurrentUserUseCase {
  constructor(private readonly auth: AuthGateway) {}

  execute(token: string): Promise<User> {
    return this.auth.getCurrentUser(token);
  }
}
