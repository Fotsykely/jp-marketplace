"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { DomainError } from "@/domain/shared/errors";
import type { SlugAvailability } from "@/domain/shops/shop";
import { checkSlugAvailability, createShop, updateShop } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { uuidSchema } from "./ids";
import { SHOP_FIELDS, shopSchema } from "./shop-schema";

const INVALID_REQUEST = "Requête invalide.";
const INVALID_FIELDS = "Vérifie les champs signalés.";
const NEW_SHOP_PATH = "/compte/boutiques/nouvelle";

const managePath = (shopId: string) => `/compte/boutiques/${shopId}`;

function parseShop(formData: FormData) {
  const raw = Object.fromEntries(SHOP_FIELDS.map((name) => [name, String(formData.get(name) ?? "")]));
  return shopSchema.safeParse(raw);
}

/** `shopId` : la boutique modifiée, dont la page « Gérer » doit aussi se rafraîchir. */
function refreshShopViews(shopId?: string) {
  // Le nom et le logo de la boutique figurent sur ses articles, que l'accueil met en cache sous ce tag.
  updateTag("items");
  revalidatePath("/compte/boutiques");
  if (shopId) revalidatePath(managePath(shopId));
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

/** Modification : la page reste affichée, le toast de succès vient de `withSuccessToast` côté formulaire. */
export async function updateShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, SHOP_FIELDS);
  const shopId = uuidSchema.safeParse(formData.get("shopId"));
  if (!shopId.success) return errorState(INVALID_REQUEST, values);

  const parsed = parseShop(formData);
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const { token } = await requireSession(managePath(shopId.data));
  try {
    await updateShop.execute({ shopId: shopId.data, draft: parsed.data, token });
  } catch (error) {
    return toErrorState(error, values);
  }

  refreshShopViews(shopId.data);
  return { status: "success", message: "Boutique mise à jour." };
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
