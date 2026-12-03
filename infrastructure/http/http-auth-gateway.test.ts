import { describe, expect, it } from "vitest";

import { mapIdentityFieldKey } from "./http-auth-gateway";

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
