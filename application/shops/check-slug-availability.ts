import type { SlugAvailability } from "@/domain/shops/shop";
import { normalizeSlugInput, validateSlug } from "@/domain/shops/shop-rules";
import type { ShopRepository } from "@/domain/shops/shop-repository";

export class CheckSlugAvailabilityUseCase {
  constructor(private readonly shops: ShopRepository) {}

  /** Un slug mal formé ou réservé est refusé ici, sans appeler l'API : seule l'unicité demande la base. */
  async execute(input: { slug: string }): Promise<SlugAvailability> {
    const slug = normalizeSlugInput(input.slug);

    const problem = validateSlug(slug);
    if (problem) return { available: false, reason: problem, suggestion: null };

    return this.shops.checkSlug(slug);
  }
}
