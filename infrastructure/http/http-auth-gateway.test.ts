import { afterEach, describe, expect, it, vi } from "vitest";

import { UnauthorizedError } from "@/domain/shared/errors";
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
