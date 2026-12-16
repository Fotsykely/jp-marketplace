import { afterEach, describe, expect, it, vi } from "vitest";

import { GoogleOAuthError } from "@/domain/shared/errors";
import { HttpGoogleOAuth } from "./http-google-oauth";

const config = {
  clientId: "client-123.apps.googleusercontent.com",
  clientSecret: "GOCSPX-very-secret",
  redirectUri: "http://localhost:3000/connexion/google/callback",
};

describe("HttpGoogleOAuth.authorizationUrl", () => {
  const url = new URL(new HttpGoogleOAuth(config).authorizationUrl({ state: "state-abc", codeChallenge: "challenge-xyz" }));

  it("envoie la personne sur la page de connexion de Google", () => {
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  });

  it("demande un code (flux « authorization code »), avec PKCE S256 et le state", () => {
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("code_challenge")).toBe("challenge-xyz");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("state")).toBe("state-abc");
  });

  it("annonce notre client et notre adresse de retour", () => {
    expect(url.searchParams.get("client_id")).toBe(config.clientId);
    expect(url.searchParams.get("redirect_uri")).toBe(config.redirectUri);
  });

  it("ne demande que l'identité et l'adresse e-mail", () => {
    expect(url.searchParams.get("scope")).toBe("openid email profile");
  });

  it("laisse choisir le compte Google", () => {
    expect(url.searchParams.get("prompt")).toBe("select_account");
  });

  it("n'expose jamais le secret du client dans l'adresse", () => {
    expect(url.toString()).not.toContain(config.clientSecret);
    expect(url.searchParams.has("client_secret")).toBe(false);
  });
});

describe("HttpGoogleOAuth.exchangeCode", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const input = { code: "4/0AdQt8q-code", codeVerifier: "verifier-" + "x".repeat(40) };
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

  it("poste le code, la clé PKCE et le secret à Google, et rend le jeton d'identité", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => json(200, { id_token: "the.id.token", access_token: "ignored" }));
    vi.stubGlobal("fetch", fetchMock);

    const idToken = await new HttpGoogleOAuth(config).exchangeCode(input);

    expect(idToken).toBe("the.id.token");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://oauth2.googleapis.com/token");
    expect(init?.method).toBe("POST");
    const body = init?.body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code: input.code,
      code_verifier: input.codeVerifier,
      grant_type: "authorization_code",
      redirect_uri: config.redirectUri,
    });
    expect((init?.headers as Record<string, string>)["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(init?.cache).toBe("no-store");
  });

  it("refuse quand Google refuse le code, sans recopier sa réponse", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => json(400, { error: "invalid_grant", error_description: "Bad Request" })),
    );

    const error = await new HttpGoogleOAuth(config).exchangeCode(input).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(GoogleOAuthError);
    expect((error as Error).message).toContain("400");
    expect((error as Error).message).not.toContain("invalid_grant");
    expect((error as Error).message).not.toContain(config.clientSecret);
  });

  it.each([
    ["sans jeton d'identité", { access_token: "only-this" }],
    ["avec un jeton vide", { id_token: "" }],
    ["avec un jeton qui n'est pas du texte", { id_token: 42 }],
  ])("refuse une réponse %s", async (_name, body) => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => json(200, body)));

    await expect(new HttpGoogleOAuth(config).exchangeCode(input)).rejects.toBeInstanceOf(GoogleOAuthError);
  });

  it("refuse une réponse qui n'est pas du JSON", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => new Response("<html>oops</html>", { status: 200 })));

    await expect(new HttpGoogleOAuth(config).exchangeCode(input)).rejects.toBeInstanceOf(GoogleOAuthError);
  });

  it("signale que Google ne répond pas", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => Promise.reject(new TypeError("fetch failed"))));

    const error = await new HttpGoogleOAuth(config).exchangeCode(input).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(GoogleOAuthError);
    expect((error as Error).message).toBe("Google ne répond pas.");
  });
});
