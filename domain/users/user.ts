import type { ShopRef } from "@/domain/shops/shop";

export type User = {
  id: string;
  userName: string;
  email: string;
  city: string | null;
  /** Privé : l'autre personne d'une réservation le voit, personne d'autre. Vide tant qu'on ne l'a pas donné. */
  phoneNumber: string | null;
  phoneIsWhatsApp: boolean;
};

export type ContactInput = { phoneNumber: string; isWhatsApp: boolean };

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
  /** Mon numéro de téléphone (obligatoire pour réserver ou négocier). */
  updateContact(contact: ContactInput, token: string): Promise<User>;
}
