import type { ShopRef } from "@/domain/shops/shop";

export type User = {
  id: string;
  userName: string;
  email: string;
  city: string | null;
};

export type SellerProfile = {
  id: string;
  userName: string;
  city: string | null;
  memberSince: string;
  availableItemsCount: number;
  /** Boutiques actives du vendeur. */
  shops: ShopRef[];
};

export interface UserRepository {
  getProfile(id: string): Promise<SellerProfile>;
}
