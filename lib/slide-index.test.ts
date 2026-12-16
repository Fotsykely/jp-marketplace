import { describe, expect, it } from "vitest";

import { slideIndexAt } from "./slide-index";

describe("slideIndexAt", () => {
  it("renvoie la première diapositive au début de la piste", () => {
    expect(slideIndexAt(0, 400, 3)).toBe(0);
  });

  it("renvoie la diapositive alignée sur le bord de la piste", () => {
    expect(slideIndexAt(400, 400, 3)).toBe(1);
    expect(slideIndexAt(800, 400, 3)).toBe(2);
  });

  it("arrondit à la diapositive la plus proche en plein défilement", () => {
    expect(slideIndexAt(190, 400, 3)).toBe(0);
    expect(slideIndexAt(210, 400, 3)).toBe(1);
  });

  it("reste dans les bornes quand la piste rebondit au-delà de ses extrémités", () => {
    expect(slideIndexAt(-60, 400, 3)).toBe(0);
    expect(slideIndexAt(1200, 400, 3)).toBe(2);
  });

  it("renvoie 0 quand la piste n'est pas encore mesurée", () => {
    expect(slideIndexAt(300, 0, 3)).toBe(0);
  });

  it("renvoie 0 quand il n'y a aucune diapositive", () => {
    expect(slideIndexAt(300, 400, 0)).toBe(0);
  });
});
