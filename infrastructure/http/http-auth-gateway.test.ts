import { afterEach, describe, expect, it, vi } from "vitest";

import { TooManyRequestsError, UnauthorizedError, ValidationError } from "@/domain/shared/errors";
import { HttpAuthGateway, mapIdentityFieldKey } from "./http-auth-gateway";

describe("mapIdentityFieldKey", () => {
  it.each([
    ["duplicateUserName", "userName"],
    ["invalidUserName", "userName"],
    ["userName", "userName"],
    ["duplicateEmail", "email"],
    ["invalidEmail", "email"],
    ["email", "email"],
    ["passwordRequiresUpper", "password"],
    ["passwordRequiresNonAlphanumeric", "password"],
    ["passwordTooShort", "password"],
    ["newPassword", "password"],
    ["NewPassword", "password"],
    ["city", "city"],
  ])("rattache %s au champ %s", (key, field) => {
    expect(mapIdentityFieldKey(key)).toBe(field);
  });
});

describe("HttpAuthGateway.logoutEverywhere", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("appelle POST /api/auth/logout-all avec le jeton en Bearer", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await new HttpAuthGateway().logoutEverywhere("jwt-abc");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).pathname).toBe("/api/auth/logout-all");
    expect(init?.method).toBe("POST");
    expect((init?.headers as Headers).get("Authorization")).toBe("Bearer jwt-abc");
  });

  it("remonte une UnauthorizedError quand la session est déjà révoquée (401)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(
        async () => new Response(null, { status: 401, headers: { "content-type": "application/problem+json" } }),
      ),
    );

    await expect(new HttpAuthGateway().logoutEverywhere("jwt-revoque")).rejects.toBeInstanceOf(UnauthorizedError);
  });
});

describe("HttpAuthGateway.requestPasswordReset", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("appelle POST /api/auth/forgot-password avec l'adresse, sans jeton", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await new HttpAuthGateway().requestPasswordReset("alice@example.com");

    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).pathname).toBe("/api/auth/forgot-password");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ email: "alice@example.com" });
    expect((init?.headers as Headers).has("Authorization")).toBe(false);
  });

  it("remonte une erreur quand l'API est injoignable", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => Promise.reject(new TypeError("fetch failed"))));

    await expect(new HttpAuthGateway().requestPasswordReset("alice@example.com")).rejects.toThrow(
      "momentanément indisponible",
    );
  });
});

describe("HttpAuthGateway.resetPassword", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const reset = { userId: "3f2b8c1e-5a4d-4c6b-9e7f-1a2b3c4d5e6f", token: "abc", newPassword: "N3w-Passw0rd!" };

  const problem = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/problem+json" } });

  it("appelle POST /api/auth/reset-password avec l'id, le jeton et le nouveau mot de passe", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await new HttpAuthGateway().resetPassword(reset);

    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).pathname).toBe("/api/auth/reset-password");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(reset);
  });

  it("rattache un mot de passe trop faible au champ « password » du formulaire", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () =>
        problem(400, { title: "One or more validation errors occurred.", errors: { NewPassword: ["Passwords must have at least one digit ('0'-'9')."] } }),
      ),
    );

    const error = await new HttpAuthGateway().resetPassword(reset).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors).toEqual({
      password: ["Passwords must have at least one digit ('0'-'9')."],
    });
  });

  it("remonte le message de l'API, sans champ, quand le lien est invalide ou expiré", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () =>
        problem(400, { title: "Ce lien est invalide ou a expiré. Demande-en un nouveau." }),
      ),
    );

    const error = await new HttpAuthGateway().resetPassword(reset).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).message).toBe("Ce lien est invalide ou a expiré. Demande-en un nouveau.");
    expect((error as ValidationError).fieldErrors).toEqual({});
  });
});

describe("HttpAuthGateway.confirmEmail", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const confirmation = { userId: "3f2b8c1e-5a4d-4c6b-9e7f-1a2b3c4d5e6f", token: "abc" };

  it("appelle POST /api/auth/confirm-email avec l'id et le jeton du lien, sans session", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await new HttpAuthGateway().confirmEmail(confirmation);

    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).pathname).toBe("/api/auth/confirm-email");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(confirmation);
    expect((init?.headers as Headers).has("Authorization")).toBe(false);
  });

  it("remonte le message de l'API, sans champ, quand le lien est invalide ou expiré", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(
        async () =>
          new Response(JSON.stringify({ title: "Ce lien est invalide ou a expiré. Demande-en un nouveau." }), {
            status: 400,
            headers: { "content-type": "application/problem+json" },
          }),
      ),
    );

    const error = await new HttpAuthGateway().confirmEmail(confirmation).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).message).toBe("Ce lien est invalide ou a expiré. Demande-en un nouveau.");
  });
});

describe("HttpAuthGateway.resendConfirmation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("appelle POST /api/auth/resend-confirmation avec le jeton en Bearer", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await new HttpAuthGateway().resendConfirmation("jwt-abc");

    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).pathname).toBe("/api/auth/resend-confirmation");
    expect(init?.method).toBe("POST");
    expect((init?.headers as Headers).get("Authorization")).toBe("Bearer jwt-abc");
  });

  it("remonte une TooManyRequestsError quand un e-mail vient déjà de partir (429)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(
        async () =>
          new Response(JSON.stringify({ title: "Un e-mail vient d'être envoyé." }), {
            status: 429,
            headers: { "content-type": "application/problem+json", "retry-after": "120" },
          }),
      ),
    );

    await expect(new HttpAuthGateway().resendConfirmation("jwt-abc")).rejects.toBeInstanceOf(TooManyRequestsError);
  });

  it("remonte une UnauthorizedError quand la session est révoquée (401)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => new Response(null, { status: 401, headers: { "content-type": "application/problem+json" } })),
    );

    await expect(new HttpAuthGateway().resendConfirmation("jwt-revoque")).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
