import type { User } from "@/domain/users/user";

export type AuthSession = {
  accessToken: string;
  /** ISO 8601, UTC. Le jeton dure 7 jours et n'est pas renouvelable : à l'échéance (ou s'il est révoqué), il faut se reconnecter. */
  expiresAt: string;
  user: User;
};

export type Credentials = {
  /** Pseudo ou e-mail (l'API détecte le `@`). */
  login: string;
  password: string;
};

export type Registration = {
  userName: string;
  email: string;
  password: string;
  city: string | null;
};

export type PasswordReset = {
  /** Les deux valeurs du lien reçu par e-mail, telles quelles. */
  userId: string;
  token: string;
  newPassword: string;
};

/** Les deux valeurs du lien de l'e-mail de confirmation, telles quelles. */
export type EmailConfirmation = { userId: string; token: string };

export interface AuthGateway {
  login(credentials: Credentials): Promise<AuthSession>;
  register(registration: Registration): Promise<AuthSession>;
  getCurrentUser(token: string): Promise<User>;
  /**
   * « Mot de passe oublié » : l'API répond toujours 204, que l'adresse ait un compte ou non
   * (elle ne doit pas révéler qui est inscrit). On ne peut donc pas savoir si un e-mail est parti.
   */
  requestPasswordReset(email: string): Promise<void>;
  /** Choisit un nouveau mot de passe avec le lien de l'e-mail (valable 1 h, une seule fois). Coupe toutes les sessions du compte. */
  resetPassword(reset: PasswordReset): Promise<void>;
  /** Confirme l'adresse avec le lien de l'e-mail de bienvenue. Sans connexion : le lien est la preuve. Sans effet si elle l'est déjà. */
  confirmEmail(confirmation: EmailConfirmation): Promise<void>;
  /** Un nouvel e-mail de confirmation. Au plus un toutes les 2 minutes (429). */
  resendConfirmation(token: string): Promise<void>;
  /** Révoque toutes les sessions du compte, celle-ci comprise : chaque appareil doit se reconnecter. */
  logoutEverywhere(token: string): Promise<void>;
}
