import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("accepte un chemin interne, avec sa requête", () => {
    expect(safeRedirectPath("/articles/abc")).toBe("/articles/abc");
    expect(safeRedirectPath("/catalogue?q=robe&page=2")).toBe("/catalogue?q=robe&page=2");
  });

  it("revient au chemin par défaut quand la valeur est absente", () => {
    expect(safeRedirectPath(undefined)).toBe("/");
    expect(safeRedirectPath(null)).toBe("/");
    expect(safeRedirectPath("")).toBe("/");
    expect(safeRedirectPath(undefined, "/compte/offres")).toBe("/compte/offres");
  });

  it.each([
    "https://evil.example",
    "http://evil.example/path",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "evil.example",
    "articles/abc",
    "/ok\nSet-Cookie: a=b",
    "/ok\r\nLocation: https://evil.example",
    "/ok\u0000",
  ])("refuse la redirection externe ou piégée %j", (value) => {
    expect(safeRedirectPath(value)).toBe("/");
  });
});
