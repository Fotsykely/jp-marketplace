import { buildCategoryTree, type Category, type CategoryNode } from "@/domain/categories/category";
import type { CategoryRepository } from "@/domain/categories/category-repository";

export type CategoryCatalog = { flat: Category[]; tree: CategoryNode[] };

export class GetCategoryTreeUseCase {
  constructor(private readonly categories: CategoryRepository) {}

  async execute(): Promise<CategoryCatalog> {
    const flat = await this.categories.list();
    return { flat, tree: buildCategoryTree(flat) };
  }
}
