import { isPlausiblePhone } from "@/domain/users/phone";
import { ValidationError } from "@/domain/shared/errors";
import type { ContactInput, User, UserRepository } from "@/domain/users/user";

export class UpdateContactUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(input: { contact: ContactInput; token: string }): Promise<User> {
    const phone = input.contact.phoneNumber.trim();
    if (!isPlausiblePhone(phone)) {
      throw new ValidationError("Numéro invalide.", { phoneNumber: ["Numéro invalide."] });
    }
    return this.users.updateContact({ ...input.contact, phoneNumber: phone }, input.token);
  }
}
