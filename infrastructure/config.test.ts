import { afterEach, describe, expect, it, vi } from "vitest";

import { readGoogleConfig } from "./config";

const SITE = "https://jp.example";

describe("readGoogleConfig", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("construit la configuration quand l'identifiant et le secret sont là", () => {
    expect(readGoogleConfig({ GOOGLE_CLIENT_ID: "id.apps.googleusercontent.com", GOOGLE_CLIENT_SECRET: "secret" }, SITE)).toEqual({
      clientId: "id.apps.googleusercontent.com",
      clientSecret: "secret",
      redirectUri: "https://jp.example/connexion/google/callback",
    });
  });

  it("retire les espaces autour des valeurs (un copier-coller les laisse souvent)", () => {
    const config = readGoogleConfig({ GOOGLE_CLIENT_ID: "  id  ", GOOGLE_CLIENT_SECRET: " secret\n" }, SITE);

    expect(config?.clientId).toBe("id");
    expect(config?.clientSecret).toBe("secret");
  });

  it("est absente sans rien dire quand rien n'est renseigné : la fonction est facultative", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(readGoogleConfig({}, SITE)).toBeNull();
    expect(readGoogleConfig({ GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "  " }, SITE)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    [{ GOOGLE_CLIENT_ID: "id" }],
    [{ GOOGLE_CLIENT_SECRET: "secret" }],
  ])("reste désactivée, en le disant, quand une seule des deux valeurs est renseignée : %j", (env) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(readGoogleConfig(env, SITE)).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0][0])).not.toContain("secret"); // le message ne recopie jamais une valeur
  });
});
