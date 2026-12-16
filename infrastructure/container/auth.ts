import "server-only";

import { GetCurrentUserUseCase } from "@/application/auth/get-current-user";
import { LoginUseCase } from "@/application/auth/login";
import { LogoutEverywhereUseCase } from "@/application/auth/logout-everywhere";
import { RegisterUseCase } from "@/application/auth/register";
import { UpdateContactUseCase } from "@/application/account/update-contact";
import { HttpAuthGateway } from "@/infrastructure/http/http-auth-gateway";
import { HttpUserRepository } from "@/infrastructure/http/http-user-repository";

const authGateway = new HttpAuthGateway();

export const login = new LoginUseCase(authGateway);
export const register = new RegisterUseCase(authGateway);
export const getCurrentUser = new GetCurrentUserUseCase(authGateway);
export const logoutEverywhere = new LogoutEverywhereUseCase(authGateway);
export const updateContact = new UpdateContactUseCase(new HttpUserRepository());
