import "server-only";

import { IsItemFavoritedUseCase } from "@/application/favorites/is-item-favorited";
import { ListMyFavoritesUseCase } from "@/application/favorites/list-my-favorites";
import { ToggleFavoriteUseCase } from "@/application/favorites/toggle-favorite";
import { AcceptOfferUseCase } from "@/application/offers/accept-offer";
import { DeclineOfferUseCase } from "@/application/offers/decline-offer";
import { FindMyOfferForItemUseCase } from "@/application/offers/find-my-offer-for-item";
import { ListItemOffersUseCase } from "@/application/offers/list-item-offers";
import { CounterOfferUseCase } from "@/application/offers/counter-offer";
import { ListMyOffersUseCase } from "@/application/offers/list-my-offers";
import { ListReceivedOffersUseCase } from "@/application/offers/list-received-offers";
import { MakeOfferUseCase } from "@/application/offers/make-offer";
import { ReserveItemUseCase } from "@/application/offers/reserve-item";
import { HttpFavoriteRepository } from "@/infrastructure/http/http-favorite-repository";
import { HttpItemRepository } from "@/infrastructure/http/http-item-repository";
import { HttpOfferRepository } from "@/infrastructure/http/http-offer-repository";

const itemRepository = new HttpItemRepository();
const offerRepository = new HttpOfferRepository();
const favoriteRepository = new HttpFavoriteRepository();

export const makeOffer = new MakeOfferUseCase(offerRepository, itemRepository);
export const reserveItem = new ReserveItemUseCase(offerRepository);
export const counterOffer = new CounterOfferUseCase(offerRepository);
export const listReceivedOffers = new ListReceivedOffersUseCase(offerRepository);
export const listMyOffers = new ListMyOffersUseCase(offerRepository);
export const listItemOffers = new ListItemOffersUseCase(offerRepository);
export const acceptOffer = new AcceptOfferUseCase(offerRepository);
export const declineOffer = new DeclineOfferUseCase(offerRepository);
export const findMyOfferForItem = new FindMyOfferForItemUseCase(offerRepository);

export const toggleFavorite = new ToggleFavoriteUseCase(favoriteRepository);
export const listMyFavorites = new ListMyFavoritesUseCase(favoriteRepository);
export const isItemFavorited = new IsItemFavoritedUseCase(favoriteRepository);

