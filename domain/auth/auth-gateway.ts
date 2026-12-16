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

export interface AuthGateway {
  login(credentials: Credentials): Promise<AuthSession>;
  register(registration: Registration): Promise<AuthSession>;
  getCurrentUser(token: string): Promise<User>;
  /** Révoque toutes les sessions du compte, celle-ci comprise : chaque appareil doit se reconnecter. */
  logoutEverywhere(token: string): Promise<void>;
}
