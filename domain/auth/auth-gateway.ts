import type { User } from "@/domain/users/user";

export type AuthSession = {
  accessToken: string;
  /** ISO 8601, UTC. Le jeton n'est pas renouvelable : à l'échéance, il faut se reconnecter. */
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
}
