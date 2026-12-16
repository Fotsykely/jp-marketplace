import { describe, expect, it } from "vitest";

import { oauthStateSchema, parseFlowCookie, pendingSignupSchema } from "./flow-state";

const oauth = { state: "s".repeat(43), verifier: "v".repeat(43), next: "/articles/1" };
const pending = { idToken: "the.id.token", suggestedUserName: "jean", next: "/" };

describe("parseFlowCookie", () => {
  it("relit ce qui a été écrit", () => {
    expect(parseFlowCookie(oauthStateSchema, JSON.stringify(oauth))).toEqual(oauth);
    expect(parseFlowCookie(pendingSignupSchema, JSON.stringify(pending))).toEqual(pending);
  });

  it.each([undefined, "", "pas du json", "{", "null", "[]", '"texte"', "42"])("rend null pour %j, sans exception", (raw) => {
    expect(parseFlowCookie(oauthStateSchema, raw)).toBeNull();
  });

  it("refuse un cookie trafiqué ou incomplet", () => {
    expect(parseFlowCookie(oauthStateSchema, JSON.stringify({ ...oauth, state: "court" }))).toBeNull();
    expect(parseFlowCookie(oauthStateSchema, JSON.stringify({ ...oauth, verifier: "court" }))).toBeNull();
    expect(parseFlowCookie(oauthStateSchema, JSON.stringify({ state: oauth.state }))).toBeNull();
    expect(parseFlowCookie(pendingSignupSchema, JSON.stringify({ ...pending, idToken: "" }))).toBeNull();
    expect(parseFlowCookie(pendingSignupSchema, JSON.stringify({ suggestedUserName: "jean", next: "/" }))).toBeNull();
  });

  it("ne confond pas les deux cookies", () => {
    expect(parseFlowCookie(pendingSignupSchema, JSON.stringify(oauth))).toBeNull();
    expect(parseFlowCookie(oauthStateSchema, JSON.stringify(pending))).toBeNull();
  });
});
