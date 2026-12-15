"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { DomainError } from "@/domain/shared/errors";
import { SHOP_IMAGE_KINDS, type SlugAvailability } from "@/domain/shops/shop";
import {
  checkSlugAvailability,
  createDefaultShop,
  createShop,
  deleteShop,
  pauseShop,
  removeShopImage,
  resumeShop,
  updateShop,
  uploadShopImage,
} from "@/infrastructure/container/shops";
import { ACTION_OK, toActionResult, type ActionResult } from "@/lib/action-result";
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
  // Vitrine publique : métadonnées et sitemap (nom, adresse, pause, suppression).
  updateTag("shops");
  revalidatePath("/compte/boutiques");
  if (shopId) revalidatePath(managePath(shopId));
}

export async function createShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, SHOP_FIELDS);
  const parsed = parseShop(formData);
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const { token } = await requireSession(NEW_SHOP_PATH);
  let shop;
  try {
    shop = await createShop.execute({ draft: parsed.data, token });
  } catch (error) {
    return toErrorState(error, values);
  }

  refreshShopViews();
  // Venue de « Vendre » faute de boutique : on y retourne, boutique présélectionnée. Valeur testée, jamais une URL libre.
  if (formData.get("apres") === "vendre") redirect(`/vendre?boutique=${shop.id}`);
  redirect("/compte/boutiques");
}

/** « Vendre sous mon nom » (page /bienvenue) : première boutique au nom du compte, puis direct vers le formulaire d'annonce. */
export async function createDefaultShopAction(): Promise<FormState> {
  const { token, user } = await requireSession("/bienvenue");
  let shop;
  try {
    shop = await createDefaultShop.execute({ userName: user.userName, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshShopViews();
  redirect(`/vendre?boutique=${shop.id}`);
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

/**
 * Pause et reprise ne diffèrent que par le use case et le message. Elles sont idempotentes côté API : les rejouer
 * (double clic, deuxième onglet) ne coûte rien, donc on n'a pas à vérifier l'état avant d'appeler.
 */
async function changeShopStatus(
  formData: FormData,
  apply: (input: { shopId: string; token: string }) => Promise<void>,
  successMessage: string,
): Promise<FormState> {
  const shopId = uuidSchema.safeParse(formData.get("shopId"));
  if (!shopId.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(managePath(shopId.data));
  try {
    await apply({ shopId: shopId.data, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshShopViews(shopId.data);
  return { status: "success", message: successMessage };
}

export async function pauseShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  return changeShopStatus(formData, (input) => pauseShop.execute(input), "Boutique mise en pause.");
}

export async function resumeShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  return changeShopStatus(formData, (input) => resumeShop.execute(input), "Boutique remise en ligne.");
}

/**
 * Suppression : la boutique disparaît, donc on quitte sa page. Un 409 (article réservé, vendu ou payé) revient sous
 * le bouton avec le message de l'API, qui propose la pause.
 */
export async function deleteShopAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const shopId = uuidSchema.safeParse(formData.get("shopId"));
  if (!shopId.success) return errorState(INVALID_REQUEST);

  const { token } = await requireSession(managePath(shopId.data));
  try {
    await deleteShop.execute({ shopId: shopId.data, token });
  } catch (error) {
    return toErrorState(error);
  }

  refreshShopViews(shopId.data);
  redirect("/compte/boutiques");
}

const imageTarget = z.object({ shopId: uuidSchema, kind: z.enum(SHOP_IMAGE_KINDS) });

/** Appelée directement par le navigateur (pas de `<form>`), un fichier à la fois : voir `ShopImageField`. */
export async function uploadShopImageAction(shopId: string, kind: string, formData: FormData): Promise<ActionResult> {
  const target = imageTarget.safeParse({ shopId, kind });
  const file = formData.get("file");
  if (!target.success || !(file instanceof File)) return { ok: false, message: INVALID_REQUEST };

  const { token } = await requireSession(managePath(target.data.shopId));
  try {
    await uploadShopImage.execute({ ...target.data, file, fileName: file.name, token });
  } catch (error) {
    return toActionResult(error);
  }

  refreshShopViews(target.data.shopId);
  return ACTION_OK;
}

export async function removeShopImageAction(shopId: string, kind: string): Promise<ActionResult> {
  const target = imageTarget.safeParse({ shopId, kind });
  if (!target.success) return { ok: false, message: INVALID_REQUEST };

  const { token } = await requireSession(managePath(target.data.shopId));
  try {
    await removeShopImage.execute({ ...target.data, token });
  } catch (error) {
    return toActionResult(error);
  }

  refreshShopViews(target.data.shopId);
  return ACTION_OK;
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
