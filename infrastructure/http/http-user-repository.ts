import "server-only";

import type { SellerProfile, UserRepository } from "@/domain/users/user";
import { apiRequest } from "./api-client";
import { sellerProfileSchema } from "./schemas";

export class HttpUserRepository implements UserRepository {
  getProfile(id: string): Promise<SellerProfile> {
    return apiRequest({ path: `/users/${encodeURIComponent(id)}`, schema: sellerProfileSchema });
  }
}
