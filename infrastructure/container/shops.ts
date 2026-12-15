import "server-only";

import { CheckSlugAvailabilityUseCase } from "@/application/shops/check-slug-availability";
import { CreateShopUseCase } from "@/application/shops/create-shop";
import { DeleteShopUseCase } from "@/application/shops/delete-shop";
import { GetMyShopUseCase } from "@/application/shops/get-my-shop";
import { GetPublicShopUseCase } from "@/application/shops/get-public-shop";
import { ListMyShopsUseCase } from "@/application/shops/list-my-shops";
import { ListPublicShopsUseCase } from "@/application/shops/list-public-shops";
import { ListShopItemsUseCase } from "@/application/shops/list-shop-items";
import { PauseShopUseCase } from "@/application/shops/pause-shop";
import { RemoveShopImageUseCase } from "@/application/shops/remove-shop-image";
import { ResumeShopUseCase } from "@/application/shops/resume-shop";
import { UpdateShopUseCase } from "@/application/shops/update-shop";
import { UploadShopImageUseCase } from "@/application/shops/upload-shop-image";
import { HttpShopRepository } from "@/infrastructure/http/http-shop-repository";

const shopRepository = new HttpShopRepository();

export const getPublicShop = new GetPublicShopUseCase(shopRepository);
export const listPublicShops = new ListPublicShopsUseCase(shopRepository);
export const checkSlugAvailability = new CheckSlugAvailabilityUseCase(shopRepository);

export const listMyShops = new ListMyShopsUseCase(shopRepository);
export const getMyShop = new GetMyShopUseCase(shopRepository);
export const createShop = new CreateShopUseCase(shopRepository);
export const updateShop = new UpdateShopUseCase(shopRepository);
export const pauseShop = new PauseShopUseCase(shopRepository);
export const resumeShop = new ResumeShopUseCase(shopRepository);
export const deleteShop = new DeleteShopUseCase(shopRepository);
export const listShopItems = new ListShopItemsUseCase(shopRepository);
export const uploadShopImage = new UploadShopImageUseCase(shopRepository);
export const removeShopImage = new RemoveShopImageUseCase(shopRepository);
