import { describe, expect, it } from "vitest";

import { distinctPhones, isPlausiblePhone } from "./phone";

describe("isPlausiblePhone", () => {
  it.each(["034 12 345 67", "+261 34 12 345 67", "0341234567", "(034) 12-345.67"])("accepte %s", (phone) => {
    expect(isPlausiblePhone(phone)).toBe(true);
  });

  it.each(["", "abc", "12345", "()()()()()()", "+++++++++++", "0341234567890123456", "034 12 3x5 67"])(
    "refuse %j",
    (phone) => {
      expect(isPlausiblePhone(phone)).toBe(false);
    },
  );
});

describe("distinctPhones", () => {
  it("retire les vides et les doublons, quelle que soit la mise en forme", () => {
    expect(distinctPhones([null, "034 12 345 67", "0341234567", undefined, " ", "033 98 765 43"])).toEqual([
      "034 12 345 67",
      "033 98 765 43",
    ]);
  });
});
