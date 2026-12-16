import "server-only";

import { ConfirmEmailUseCase } from "@/application/auth/confirm-email";
import { GetCurrentUserUseCase } from "@/application/auth/get-current-user";
import { LoginUseCase } from "@/application/auth/login";
import { LogoutEverywhereUseCase } from "@/application/auth/logout-everywhere";
import { RegisterUseCase } from "@/application/auth/register";
import { SignInWithGoogleCodeUseCase } from "@/application/auth/sign-in-with-google-code";
import { SignInWithGoogleUseCase } from "@/application/auth/sign-in-with-google";
import { ResendConfirmationUseCase } from "@/application/auth/resend-confirmation";
import { RequestPasswordResetUseCase } from "@/application/auth/request-password-reset";
import { ResetPasswordUseCase } from "@/application/auth/reset-password";
import { UpdateContactUseCase } from "@/application/account/update-contact";
import { getConfig } from "@/infrastructure/config";
import { HttpGoogleOAuth } from "@/infrastructure/google/http-google-oauth";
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
export const signInWithGoogle = new SignInWithGoogleUseCase(authGateway);

/** Null tant que GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET ne sont pas renseignés : « Continuer avec Google » est alors absent. */
const googleConfig = getConfig().google;
export const googleOAuth = googleConfig ? new HttpGoogleOAuth(googleConfig) : null;
export const signInWithGoogleCode = googleOAuth ? new SignInWithGoogleCodeUseCase(googleOAuth, authGateway) : null;

export const logoutEverywhere = new LogoutEverywhereUseCase(authGateway);
export const updateContact = new UpdateContactUseCase(new HttpUserRepository());
