import { describe, expect, it } from "vitest";

import { ValidationError } from "@/domain/shared/errors";
import type { ContactInput, User, UserRepository } from "@/domain/users/user";
import { UpdateContactUseCase } from "./update-contact";

function setup() {
  const sent: ContactInput[] = [];
  const users = {
    updateContact: async (contact: ContactInput) => {
      sent.push(contact);
      return { phoneNumber: contact.phoneNumber, phoneIsWhatsApp: contact.isWhatsApp } as User;
    },
  } as unknown as UserRepository;
  return { sent, useCase: new UpdateContactUseCase(users) };
}

describe("UpdateContactUseCase", () => {
  it("enregistre le numéro sans les espaces autour", async () => {
    const { sent, useCase } = setup();

    await useCase.execute({ contact: { phoneNumber: "  034 12 345 67 ", isWhatsApp: true }, token: "jwt" });

    expect(sent).toEqual([{ phoneNumber: "034 12 345 67", isWhatsApp: true }]);
  });

  it("refuse un numéro invraisemblable sans appeler l'API", async () => {
    const { sent, useCase } = setup();

    const error = await useCase
      .execute({ contact: { phoneNumber: "()()()()", isWhatsApp: true }, token: "jwt" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors.phoneNumber).toHaveLength(1);
    expect(sent).toHaveLength(0);
  });
});
