import { describe, expect, it } from "vitest";

import { hasUnsavedChanges } from "./unsaved-changes";

const NAMES = ["title", "description", "shopId"];

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.append(name, value);
  return data;
}

describe("hasUnsavedChanges", () => {
  it("ne voit rien dans un formulaire vide, même avec une boutique présélectionnée", () => {
    expect(hasUnsavedChanges(NAMES, {}, form({ title: "", description: "" }))).toBe(false);
    expect(hasUnsavedChanges(NAMES, { shopId: "s1" }, form({ title: "", shopId: "s1" }))).toBe(false);
  });

  it("voit un champ rempli, modifié ou vidé", () => {
    expect(hasUnsavedChanges(NAMES, {}, form({ title: "Veste" }))).toBe(true);
    expect(hasUnsavedChanges(NAMES, { shopId: "s1" }, form({ shopId: "s2" }))).toBe(true);
    expect(hasUnsavedChanges(NAMES, { title: "Veste" }, form({ title: "" }))).toBe(true);
  });

  it("ne voit plus rien quand la valeur de départ est remise", () => {
    expect(hasUnsavedChanges(NAMES, { title: "Veste" }, form({ title: "Veste" }))).toBe(false);
  });

  it("ignore la forme des retours à la ligne et les champs non suivis", () => {
    const current = form({ description: "a\nb", itemId: "42" });
    expect(hasUnsavedChanges(NAMES, { description: "a\r\nb" }, current)).toBe(false);
  });
});
