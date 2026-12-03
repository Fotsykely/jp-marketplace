import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { GetCategoryTreeUseCase, type CategoryCatalog } from "@/application/catalog/get-category-tree";
import { GetItemDetailUseCase } from "@/application/catalog/get-item-detail";
import { GetSellerProfileUseCase } from "@/application/catalog/get-seller-profile";
import { SearchItemsUseCase } from "@/application/catalog/search-items";
import type { ItemDetail, ItemFilters, ItemSummary } from "@/domain/items/item";
import type { Paged } from "@/domain/shared/pagination";
import { HttpCategoryRepository } from "@/infrastructure/http/http-category-repository";
import { HttpItemRepository } from "@/infrastructure/http/http-item-repository";
import { HttpUserRepository } from "@/infrastructure/http/http-user-repository";

const itemRepository = new HttpItemRepository();
const categoryRepository = new HttpCategoryRepository();
const userRepository = new HttpUserRepository();

export const searchItems = new SearchItemsUseCase(itemRepository);
export const getItemDetail = new GetItemDetailUseCase(itemRepository);
export const getSellerProfile = new GetSellerProfileUseCase(userRepository);
const getCategoryTree = new GetCategoryTreeUseCase(categoryRepository);

/** Les catégories changent rarement : mises en cache une heure (données publiques, sans cookie). */
export async function getCategoryCatalog(): Promise<CategoryCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return getCategoryTree.execute();
}

/** Vitrine de l'accueil : données publiques, rafraîchies à la minute ou à la publication d'une annonce. */
export async function getLatestItems(pageSize: number): Promise<Paged<ItemSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items");
  return searchItems.execute({ sort: "newest", pageSize });
}

/** Pour `generateMetadata` : un titre légèrement en retard est acceptable, un appel API par visite ne l'est pas. */
export async function getItemForMetadata(itemId: string): Promise<ItemDetail> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`item-${itemId}`);
  return getItemDetail.execute(itemId);
}

export type { ItemFilters };
