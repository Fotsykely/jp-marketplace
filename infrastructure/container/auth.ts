import "server-only";

import { GetCurrentUserUseCase } from "@/application/auth/get-current-user";
import { LoginUseCase } from "@/application/auth/login";
import { RegisterUseCase } from "@/application/auth/register";
import { HttpAuthGateway } from "@/infrastructure/http/http-auth-gateway";

const authGateway = new HttpAuthGateway();

export const login = new LoginUseCase(authGateway);
export const register = new RegisterUseCase(authGateway);
export const getCurrentUser = new GetCurrentUserUseCase(authGateway);
