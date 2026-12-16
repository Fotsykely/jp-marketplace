import "server-only";

import type { ContactInput, SellerProfile, User, UserRepository } from "@/domain/users/user";
import { apiRequest } from "./api-client";
import { sellerProfileSchema, userSchema } from "./schemas";

export class HttpUserRepository implements UserRepository {
  getProfile(id: string): Promise<SellerProfile> {
    return apiRequest({ path: `/users/${encodeURIComponent(id)}`, schema: sellerProfileSchema });
  }

  updateContact(contact: ContactInput, token: string): Promise<User> {
    return apiRequest({ method: "PUT", path: "/users/me/contact", token, json: contact, schema: userSchema });
  }
}
