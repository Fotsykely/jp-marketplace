import type { SellerProfile, UserRepository } from "@/domain/users/user";

export class GetSellerProfileUseCase {
  constructor(private readonly users: UserRepository) {}

  execute(sellerId: string): Promise<SellerProfile> {
    return this.users.getProfile(sellerId);
  }
}
