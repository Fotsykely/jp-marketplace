"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import {
  createListing,
  deleteItemPhoto,
  deleteListing,
  updateListing,
  uploadItemPhoto,
} from "@/infrastructure/container/listings";
import { ACTION_OK, toActionResult, type ActionResult } from "@/lib/action-result";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { uuidSchema } from "./ids";
import { LISTING_FIELDS } from "./listing-field-names";
import { createListingSchema, updateListingSchema } from "./listing-schema";

const INVALID_REQUEST = "Requête invalide.";
const INVALID_FIELDS = "Vérifie les champs signalés.";

/** Après création : les photos s'envoient ensuite une par une depuis le navigateur. */
export type CreateListingState = FormState | { status: "created"; itemId: string };

function readField(formData: FormData, name: (typeof LISTING_FIELDS)[number]): string {
  const value = String(formData.get(name) ?? "");
  // Saisie française : « 12,50 » est accepté.
  return name === "price" ? value.replace(",", ".") : value;
}

function readListing(formData: FormData) {
  return Object.fromEntries(LISTING_FIELDS.map((name) => [name, readField(formData, name)]));
}

function refreshListingViews(itemId?: string) {
  updateTag("items");
  revalidatePath("/compte/annonces");
  // Le nombre d'articles disponibles d'une boutique et sa liste d'articles changent avec chaque annonce.
  revalidatePath("/compte/boutiques");
  revalidatePath("/compte/boutiques/[id]", "page");
  if (itemId) {
    updateTag(`item-${itemId}`);
    revalidatePath(`/articles/${itemId}`);
    revalidatePath(`/articles/${itemId}/modifier`);
  }
}

export async function createListingAction(
  _previous: CreateListingState,
  formData: FormData,
): Promise<CreateListingState> {
  const values = formValues(formData, LISTING_FIELDS);
  const parsed = createListingSchema.safeParse(readListing(formData));
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const { token } = await requireSession("/vendre");
  try {
    const item = await createListing.execute({ draft: parsed.data, token });
    refreshListingViews(item.id);
    return { status: "created", itemId: item.id };
  } catch (error) {
    return toErrorState(error, values);
  }
}

export async function updateListingAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, LISTING_FIELDS);
  const itemId = uuidSchema.safeParse(formData.get("itemId"));
  if (!itemId.success) return errorState(INVALID_REQUEST, values);

  const parsed = updateListingSchema.safeParse(readListing(formData));
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const { token } = await requireSession(`/articles/${itemId.data}/modifier`);
  try {
    await updateListing.execute({ itemId: itemId.data, draft: parsed.data, token });
  } catch (error) {
    return toErrorState(error, values);
  }

  refreshListingViews(itemId.data);
  redirect(`/articles/${itemId.data}`);
}

export async function deleteListingAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const itemId = uuidSchema.safeParse(formData.get("itemId"));
  if (!itemId.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(`/articles/${itemId.data}`);
  try {
    await deleteListing.execute({ itemId: itemId.data, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshListingViews(itemId.data);
  redirect("/compte/annonces");
}

const photoTarget = z.object({ itemId: uuidSchema });

export async function uploadPhotoAction(itemId: string, formData: FormData): Promise<ActionResult> {
  const target = photoTarget.safeParse({ itemId });
  const file = formData.get("file");
  if (!target.success || !(file instanceof File)) return { ok: false, message: INVALID_REQUEST };

  const { token } = await requireSession(`/articles/${target.data.itemId}/modifier`);
  try {
    await uploadItemPhoto.execute({ itemId: target.data.itemId, file, fileName: file.name, token });
  } catch (error) {
    return toActionResult(error);
  }

  refreshListingViews(target.data.itemId);
  return ACTION_OK;
}

export async function deletePhotoAction(itemId: string, photoId: number): Promise<ActionResult> {
  const target = photoTarget.safeParse({ itemId });
  if (!target.success || !Number.isInteger(photoId) || photoId < 1) {
    return { ok: false, message: INVALID_REQUEST };
  }

  const { token } = await requireSession(`/articles/${target.data.itemId}/modifier`);
  try {
    await deleteItemPhoto.execute({ itemId: target.data.itemId, photoId, token });
  } catch (error) {
    return toActionResult(error);
  }

  refreshListingViews(target.data.itemId);
  return ACTION_OK;
}
