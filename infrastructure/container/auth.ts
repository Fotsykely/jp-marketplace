import "server-only";

import { ConfirmEmailUseCase } from "@/application/auth/confirm-email";
import { GetCurrentUserUseCase } from "@/application/auth/get-current-user";
import { LoginUseCase } from "@/application/auth/login";
import { LogoutEverywhereUseCase } from "@/application/auth/logout-everywhere";
import { RegisterUseCase } from "@/application/auth/register";
import { ResendConfirmationUseCase } from "@/application/auth/resend-confirmation";
import { RequestPasswordResetUseCase } from "@/application/auth/request-password-reset";
import { ResetPasswordUseCase } from "@/application/auth/reset-password";
import { UpdateContactUseCase } from "@/application/account/update-contact";
import { HttpAuthGateway } from "@/infrastructure/http/http-auth-gateway";
import { HttpUserRepository } from "@/infrastructure/http/http-user-repository";

const authGateway = new HttpAuthGateway();

export const login = new LoginUseCase(authGateway);
export const register = new RegisterUseCase(authGateway);
export const getCurrentUser = new GetCurrentUserUseCase(authGateway);
export const requestPasswordReset = new RequestPasswordResetUseCase(authGateway);
export const resetPassword = new ResetPasswordUseCase(authGateway);
export const confirmEmail = new ConfirmEmailUseCase(authGateway);
export const resendConfirmation = new ResendConfirmationUseCase(authGateway);
export const logoutEverywhere = new LogoutEverywhereUseCase(authGateway);
export const updateContact = new UpdateContactUseCase(new HttpUserRepository());
