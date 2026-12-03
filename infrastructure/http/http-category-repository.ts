import "server-only";

import { z } from "zod";

import type { Category } from "@/domain/categories/category";
import type { CategoryRepository } from "@/domain/categories/category-repository";
import { apiRequest } from "./api-client";
import { categorySchema } from "./schemas";

export class HttpCategoryRepository implements CategoryRepository {
  list(): Promise<Category[]> {
    return apiRequest({ path: "/categories", schema: z.array(categorySchema) });
  }
}
