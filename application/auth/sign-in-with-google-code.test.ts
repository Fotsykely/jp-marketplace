import { describe, expect, it } from "vitest";

import type { AuthGateway, GoogleSignInInput, GoogleSignInOutcome } from "@/domain/auth/auth-gateway";
import type { GoogleOAuth } from "@/domain/auth/google-oauth";
import { GoogleOAuthError, UnauthorizedError } from "@/domain/shared/errors";
import { SignInWithGoogleCodeUseCase } from "./sign-in-with-google-code";
import { SignInWithGoogleUseCase } from "./sign-in-with-google";

const SESSION = {
  accessToken: "api-jwt",
  expiresAt: "2026-12-24T00:00:00Z",
  user: { id: "u1", userName: "jean", email: "jean@example.com", city: null, phoneNumber: null, phoneIsWhatsApp: true, emailConfirmed: true },
};

function setup(outcome: GoogleSignInOutcome | Error = { status: "signed-in", session: SESSION }) {
  const calls: string[] = [];
  const sentToApi: GoogleSignInInput[] = [];
  const exchanged: { code: string; codeVerifier: string }[] = [];

  const oauth: GoogleOAuth = {
    authorizationUrl: () => "https://accounts.google.com/",
    exchangeCode: async (input) => {
      calls.push("exchange");
      exchanged.push(input);
      return "google.id.token";
    },
  };
  const auth = {
    signInWithGoogle: async (input: GoogleSignInInput) => {
      calls.push("api");
      sentToApi.push(input);
      if (outcome instanceof Error) throw outcome;
      return outcome;
    },
  } as unknown as AuthGateway;

  return { calls, sentToApi, exchanged, auth, oauth };
}

describe("SignInWithGoogleCodeUseCase", () => {
  it("échange le code avec la clé PKCE, puis donne le jeton d'identité à l'API (dans cet ordre)", async () => {
    const { calls, sentToApi, exchanged, auth, oauth } = setup();

    const result = await new SignInWithGoogleCodeUseCase(oauth, auth).execute({ code: "the-code", codeVerifier: "the-verifier" });

    expect(calls).toEqual(["exchange", "api"]);
    expect(exchanged).toEqual([{ code: "the-code", codeVerifier: "the-verifier" }]);
    expect(sentToApi).toEqual([{ idToken: "google.id.token" }]); // sans pseudo : c'est l'API qui dit si elle en veut un
    expect(result.outcome).toEqual({ status: "signed-in", session: SESSION });
  });

  it("garde le jeton d'identité pour la suite quand l'API demande un pseudo", async () => {
    const { auth, oauth } = setup({ status: "username-required", suggestedUserName: "jean" });

    const result = await new SignInWithGoogleCodeUseCase(oauth, auth).execute({ code: "c", codeVerifier: "v" });

    expect(result.outcome).toEqual({ status: "username-required", suggestedUserName: "jean" });
    expect(result.idToken).toBe("google.id.token");
  });

  it("n'appelle pas l'API quand Google refuse le code", async () => {
    const { calls, auth, oauth } = setup();
    oauth.exchangeCode = async () => {
      throw new GoogleOAuthError("Google a refusé l'échange du code (400).");
    };

    await expect(new SignInWithGoogleCodeUseCase(oauth, auth).execute({ code: "c", codeVerifier: "v" })).rejects.toBeInstanceOf(
      GoogleOAuthError,
    );
    expect(calls).toEqual([]);
  });

  it("remonte le refus de l'API (jeton rejeté)", async () => {
    const { auth, oauth } = setup(new UnauthorizedError("Connexion avec Google impossible."));

    await expect(new SignInWithGoogleCodeUseCase(oauth, auth).execute({ code: "c", codeVerifier: "v" })).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});

describe("SignInWithGoogleUseCase", () => {
  it("redonne le jeton à l'API avec le pseudo et la ville choisis", async () => {
    const { sentToApi, auth } = setup();

    const outcome = await new SignInWithGoogleUseCase(auth).execute({ idToken: "tok", userName: "jean", city: "Lyon" });

    expect(sentToApi).toEqual([{ idToken: "tok", userName: "jean", city: "Lyon" }]);
    expect(outcome.status).toBe("signed-in");
  });
});
