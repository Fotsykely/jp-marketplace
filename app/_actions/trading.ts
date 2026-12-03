"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import {
  acceptOffer,
  declineOffer,
  makeOffer,
  startCheckout,
  toggleFavorite,
} from "@/infrastructure/container/trading";
import { cancelReservation } from "@/infrastructure/container/listings";
import { ACTION_OK, toActionResult, type ActionResult } from "@/lib/action-result";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { uuidSchema } from "./ids";

const INVALID_REQUEST = "Requête invalide.";

const itemIdSchema = z.object({ itemId: uuidSchema });
const offerIdSchema = z.object({ offerId: uuidSchema, itemId: uuidSchema });
const makeOfferSchema = z.object({
  itemId: uuidSchema,
  amount: z.coerce
    .number({ error: "Saisis un montant valide." })
    .positive("Saisis un montant supérieur à 0."),
});

/** Les pages qui affichent l'état d'une annonce ou d'une offre doivent être rafraîchies. */
function refreshItemViews(itemId: string) {
  revalidatePath(`/articles/${itemId}`);
  revalidatePath("/compte/offres");
  revalidatePath("/compte/annonces");
  updateTag("items");
  updateTag(`item-${itemId}`);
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
    return toErrorState(error, values);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Offre envoyée au vendeur." };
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

export async function startCheckoutAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = itemIdSchema.safeParse({ itemId: formData.get("itemId") });
  if (!parsed.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${parsed.data.itemId}`);
  let url: string;
  try {
    ({ url } = await startCheckout.execute({ itemId: parsed.data.itemId, token }));
  } catch (error) {
    return toErrorState(error);
  }

  redirect(url);
}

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
    return toErrorState(error);
  }

  refreshItemViews(parsed.data.itemId);
  return { status: "success", message: "Offre acceptée : l'article est réservé pour l'acheteur." };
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
