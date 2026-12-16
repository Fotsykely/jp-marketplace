"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { OFFER_PARTIES } from "@/domain/offers/offer";
import { EmailNotConfirmedError, PhoneRequiredError } from "@/domain/shared/errors";
import {
  acceptOffer,
  counterOffer,
  declineOffer,
  makeOffer,
  reserveItem,
  toggleFavorite,
} from "@/infrastructure/container/trading";
import { cancelReservation, markSold } from "@/infrastructure/container/listings";
import { ACTION_OK, toActionResult, type ActionResult } from "@/lib/action-result";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { uuidSchema } from "./ids";

const INVALID_REQUEST = "Requête invalide.";

const itemIdSchema = z.object({ itemId: uuidSchema });
const offerIdSchema = z.object({ offerId: uuidSchema, itemId: uuidSchema });

const amountSchema = z.coerce
  .number({ error: "Saisis un montant valide." })
  .positive("Saisis un montant supérieur à 0.");

const makeOfferSchema = z.object({ itemId: uuidSchema, amount: amountSchema });

/** Le contexte de la contre-offre (prix demandé, prix sur la table) sert à répondre tout de suite ; l'API revérifie tout. */
const counterOfferSchema = z.object({
  offerId: uuidSchema,
  itemId: uuidSchema,
  amount: amountSchema,
  price: z.coerce.number().positive(),
  otherAmount: z.coerce.number().positive(),
  party: z.enum(OFFER_PARTIES),
});

/** Les pages qui affichent l'état d'une annonce, d'une offre ou d'une réservation doivent être rafraîchies. */
function refreshItemViews(itemId: string) {
  revalidatePath(`/articles/${itemId}`);
  revalidatePath("/compte/offres");
  revalidatePath("/compte/annonces");
  revalidatePath("/compte/ventes");
  updateTag("items");
  updateTag(`item-${itemId}`);
}

/**
 * Comme `toErrorState`, mais une personne à qui il manque quelque chose pour réserver ou négocier est envoyée le compléter :
 * son adresse e-mail à confirmer (« Sécurité »), ou son numéro de téléphone (« Coordonnées »), pour que l'autre puisse la joindre.
 * Elle est ensuite ramenée sur l'article.
 */
function failOrCompleteAccount(error: unknown, itemId: string, values: Record<string, string> = {}): FormState {
  const back = encodeURIComponent(`/articles/${itemId}`);
  if (error instanceof EmailNotConfirmedError) redirect(`/compte/securite?next=${back}`);
  if (error instanceof PhoneRequiredError) redirect(`/compte/coordonnees?next=${back}`);
  return toErrorState(error, values);
}

export async function makeOfferAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["amount"]);
  const parsed = makeOfferSchema.safeParse({
    itemId: formData.get("itemId"),
    amount: String(formData.get("amount") ?? "").replace(",", "."),
  });
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors(parsed.error);
    if (fieldErrors.itemId) return errorState(INVALID_REQUEST, values);
    return errorState(fieldErrors.amount ?? INVALID_REQUEST, values, fieldErrors);
  }

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await makeOffer.execute({ itemId: parsed.data.itemId, amount: parsed.data.amount, token });
  } catch (error) {
    return failOrCompleteAccount(error, parsed.data.itemId, values);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Offre envoyée au vendeur." };
}

/** « Réserver » : l'article est bloqué 48 h au prix affiché, sans attendre le vendeur. */
export async function reserveItemAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = itemIdSchema.safeParse({ itemId: formData.get("itemId") });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await reserveItem.execute({ itemId: parsed.data.itemId, token });
  } catch (error) {
    return failOrCompleteAccount(error, parsed.data.itemId);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Article réservé pour 48 h. Contacte le vendeur pour organiser la remise." };
}

export async function toggleFavoriteAction(itemId: string, favorite: boolean): Promise<ActionResult> {
  const parsed = itemIdSchema.safeParse({ itemId });
  if (!parsed.success) return { ok: false, message: INVALID_REQUEST };

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await toggleFavorite.execute({ itemId: parsed.data.itemId, favorite: favorite === true, token });
  } catch (error) {
    return toActionResult(error);
  }

  revalidatePath("/compte/favoris");
  revalidatePath(`/articles/${parsed.data.itemId}`);
  return ACTION_OK;
}

/** Le vendeur accepte l'offre de l'acheteur, ou l'acheteur la contre-offre du vendeur : dans les deux cas l'article est réservé. */
export async function acceptOfferAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = offerIdSchema.safeParse({
    offerId: formData.get("offerId"),
    itemId: formData.get("itemId"),
  });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await acceptOffer.execute({ offerId: parsed.data.offerId, token });
  } catch (error) {
    return failOrCompleteAccount(error, parsed.data.itemId);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Accord conclu : l'article est réservé pour 48 h." };
}

export async function declineOfferAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = offerIdSchema.safeParse({
    offerId: formData.get("offerId"),
    itemId: formData.get("itemId"),
  });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await declineOffer.execute({ offerId: parsed.data.offerId, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Offre refusée." };
}

/** Répond à une offre par un autre prix. */
export async function counterOfferAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["amount"]);
  const parsed = counterOfferSchema.safeParse({
    offerId: formData.get("offerId"),
    itemId: formData.get("itemId"),
    amount: String(formData.get("amount") ?? "").replace(",", "."),
    price: formData.get("price"),
    otherAmount: formData.get("otherAmount"),
    party: formData.get("party"),
  });
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors(parsed.error);
    if (fieldErrors.amount && Object.keys(fieldErrors).length === 1) return errorState(fieldErrors.amount, values, fieldErrors);
    return errorState(INVALID_REQUEST, values);
  }

  const { offerId, itemId, amount, price, otherAmount, party } = parsed.data;
  const { token } = await requireSession(`/articles/${itemId}`);
  try {
    await counterOffer.execute({ offerId, amount, context: { by: party, price, otherAmount }, token });
  } catch (error) {
    return failOrCompleteAccount(error, itemId, values);
  }

  refreshItemViews(itemId);
  return { status: "success", message: "Ton prix a été envoyé." };
}

/** Le vendeur ou l'acheteur annule la réservation : l'article est tout de suite remis en vente et la place de l'acheteur se libère. */
export async function cancelReservationAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = itemIdSchema.safeParse({ itemId: formData.get("itemId") });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await cancelReservation.execute({ itemId: parsed.data.itemId, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Réservation annulée : l'article est de nouveau disponible." };
}

/** « Vente conclue » après la remise, ou « Vendu ailleurs » : le vendeur ferme l'annonce, pour de bon. */
export async function markSoldAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = itemIdSchema.safeParse({ itemId: formData.get("itemId") });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  try {
    await markSold.execute({ itemId: parsed.data.itemId, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Vente enregistrée : l'article est marqué comme vendu." };
}
