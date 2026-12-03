import type { Category } from "./category";

export interface CategoryRepository {
  list(): Promise<Category[]>;
}
