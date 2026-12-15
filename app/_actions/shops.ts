"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { DomainError } from "@/domain/shared/errors";
import type { SlugAvailability } from "@/domain/shops/shop";
import { checkSlugAvailability, createShop } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { SHOP_FIELDS, shopSchema } from "./shop-schema";

const INVALID_FIELDS = "Vérifie les champs signalés.";
const NEW_SHOP_PATH = "/compte/boutiques/nouvelle";

function parseShop(formData: FormData) {
  const raw = Object.fromEntries(SHOP_FIELDS.map((name) => [name, String(formData.get(name) ?? "")]));
  return shopSchema.safeParse(raw);
}

function refreshShopViews() {
  revalidatePath("/compte/boutiques");
}

export async function createShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, SHOP_FIELDS);
  const parsed = parseShop(formData);
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const { token } = await requireSession(NEW_SHOP_PATH);
  try {
    await createShop.execute({ draft: parsed.data, token });
  } catch (error) {
    return toErrorState(error, values);
  }

  refreshShopViews();
  redirect("/compte/boutiques");
}

const slugInput = z.string().max(200);

/**
 * Vérification « en direct » du slug pendant la saisie. Donnée publique (aucune session requise) et simple aide :
 * la création revérifie tout. `null` quand l'API ne répond pas, pour que le formulaire reste utilisable.
 */
export async function checkSlugAction(slug: string): Promise<SlugAvailability | null> {
  const parsed = slugInput.safeParse(slug);
  if (!parsed.success) return { available: false, reason: "Invalid", suggestion: null };

  try {
    return await checkSlugAvailability.execute({ slug: parsed.data });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof DomainError) return null;
    throw error;
  }
}
