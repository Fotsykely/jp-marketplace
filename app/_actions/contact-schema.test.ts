import { describe, expect, it } from "vitest";

import { contactSchema } from "./contact-schema";

describe("contactSchema", () => {
  it("accepte un numéro malgache ou international et retire les espaces autour", () => {
    expect(contactSchema.parse({ phoneNumber: "  034 12 345 67 " }).phoneNumber).toBe("034 12 345 67");
    expect(contactSchema.parse({ phoneNumber: "+261 34 12 345 67" }).phoneNumber).toBe("+261 34 12 345 67");
  });

  it.each(["", "   ", "abc", "12345", "()()()()()"])("refuse %j avec un message sur le champ", (phoneNumber) => {
    const result = contactSchema.safeParse({ phoneNumber });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path[0]).toBe("phoneNumber");
  });
});
