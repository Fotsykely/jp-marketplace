import "server-only";

import { CancelReservationUseCase } from "@/application/listings/cancel-reservation";
import { CreateListingUseCase } from "@/application/listings/create-listing";
import { DeleteItemPhotoUseCase } from "@/application/listings/delete-item-photo";
import { DeleteListingUseCase } from "@/application/listings/delete-listing";
import { ListItemPhotosUseCase } from "@/application/listings/list-item-photos";
import { MarkSoldUseCase } from "@/application/listings/mark-sold";
import { UpdateListingUseCase } from "@/application/listings/update-listing";
import { UploadItemPhotoUseCase } from "@/application/listings/upload-item-photo";
import { HttpItemRepository } from "@/infrastructure/http/http-item-repository";

const itemRepository = new HttpItemRepository();

export const createListing = new CreateListingUseCase(itemRepository);
export const updateListing = new UpdateListingUseCase(itemRepository);
export const deleteListing = new DeleteListingUseCase(itemRepository);
export const uploadItemPhoto = new UploadItemPhotoUseCase(itemRepository);
export const deleteItemPhoto = new DeleteItemPhotoUseCase(itemRepository);
export const listItemPhotos = new ListItemPhotosUseCase(itemRepository);
export const cancelReservation = new CancelReservationUseCase(itemRepository);
export const markSold = new MarkSoldUseCase(itemRepository);
