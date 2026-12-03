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
};

export interface UserRepository {
  getProfile(id: string): Promise<SellerProfile>;
}
