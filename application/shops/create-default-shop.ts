import { ConflictError, ValidationError } from "@/domain/shared/errors";
import type { Shop } from "@/domain/shops/shop";
import { candidateSlugs } from "@/domain/shops/shop-rules";
import type { ShopRepository } from "@/domain/shops/shop-repository";

/**
 * « Vendre sous mon nom » : crée la première boutique d'un compte, nommée comme lui, sans rien lui demander.
 * L'adresse vient du nom ; si elle est prise, on essaie la suivante (`nom`, `nom-2`, `nom-3`…).
 */
export class CreateDefaultShopUseCase {
  constructor(private readonly shops: ShopRepository) {}

  async execute(input: { userName: string; token: string }): Promise<Shop> {
    // Sans cette garde, un second envoi (double clic, onglet rejoué) verrait son adresse « prise » par la boutique
    // qui vient d'être créée et en ouvrirait une deuxième sous `nom-2`.
    const mine = await this.shops.listMine(input.token);
    if (mine.used > 0) throw new ConflictError("Tu as déjà une boutique.");

    const slugs = candidateSlugs(input.userName);
    if (slugs.length === 0) {
      throw new ValidationError("On ne peut pas déduire une adresse de ton nom : choisis-en une toi-même.");
    }

    for (const slug of slugs) {
      try {
        // Ville vide : à la création, l'API reprend celle du compte.
        return await this.shops.create(
          { name: input.userName, slug, description: null, city: null, contactPhone: null },
          input.token,
        );
      } catch (error) {
        // Seul un conflit d'adresse mérite un nouvel essai : la limite de boutiques est exclue par la garde ci-dessus.
        if (!(error instanceof ConflictError)) throw error;
      }
    }
    throw new ConflictError("Les adresses tirées de ton nom sont déjà prises : choisis-en une toi-même.");
  }
}
