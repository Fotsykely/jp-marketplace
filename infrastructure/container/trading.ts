import "server-only";

import { IsItemFavoritedUseCase } from "@/application/favorites/is-item-favorited";
import { ListMyFavoritesUseCase } from "@/application/favorites/list-my-favorites";
import { ToggleFavoriteUseCase } from "@/application/favorites/toggle-favorite";
import { AcceptOfferUseCase } from "@/application/offers/accept-offer";
import { DeclineOfferUseCase } from "@/application/offers/decline-offer";
import { FindMyOfferForItemUseCase } from "@/application/offers/find-my-offer-for-item";
import { ListItemOffersUseCase } from "@/application/offers/list-item-offers";
import { ListMyOffersUseCase } from "@/application/offers/list-my-offers";
import { MakeOfferUseCase } from "@/application/offers/make-offer";
import { StartCheckoutUseCase } from "@/application/payments/start-checkout";
import { HttpFavoriteRepository } from "@/infrastructure/http/http-favorite-repository";
import { HttpItemRepository } from "@/infrastructure/http/http-item-repository";
import { HttpOfferRepository } from "@/infrastructure/http/http-offer-repository";
import { HttpPaymentGateway } from "@/infrastructure/http/http-payment-gateway";

const itemRepository = new HttpItemRepository();
const offerRepository = new HttpOfferRepository();
const favoriteRepository = new HttpFavoriteRepository();
const paymentGateway = new HttpPaymentGateway();

export const makeOffer = new MakeOfferUseCase(offerRepository, itemRepository);
export const listMyOffers = new ListMyOffersUseCase(offerRepository);
export const listItemOffers = new ListItemOffersUseCase(offerRepository);
export const acceptOffer = new AcceptOfferUseCase(offerRepository);
export const declineOffer = new DeclineOfferUseCase(offerRepository);
export const findMyOfferForItem = new FindMyOfferForItemUseCase(offerRepository);

export const toggleFavorite = new ToggleFavoriteUseCase(favoriteRepository);
export const listMyFavorites = new ListMyFavoritesUseCase(favoriteRepository);
export const isItemFavorited = new IsItemFavoritedUseCase(favoriteRepository);

export const startCheckout = new StartCheckoutUseCase(paymentGateway);
