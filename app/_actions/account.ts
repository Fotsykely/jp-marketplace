"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { updateContact } from "@/infrastructure/container/auth";
import { requireSession } from "@/lib/current-user";
import { errorState, formValues, toErrorState, zodFieldErrors, type FormState } from "@/lib/form-state";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { CONTACT_FIELDS, contactSchema } from "./contact-schema";

const CONTACT_PATH = "/compte/coordonnees";
const INVALID_FIELDS = "Vérifie le numéro saisi.";

/**
 * Enregistre mon numéro. Venu d'un article (« réserver » sans numéro), `next` ramène sur cet article :
 * sinon la page reste affichée et le toast de succès vient de `withSuccessToast`.
 */
export async function updateContactAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CONTACT_FIELDS);
  const parsed = contactSchema.safeParse({ phoneNumber: formData.get("phoneNumber") });
  if (!parsed.success) return errorState(INVALID_FIELDS, values, zodFieldErrors(parsed.error));

  const nextValue = formData.get("next");
  const next = typeof nextValue === "string" && nextValue !== "" ? safeRedirectPath(nextValue, "") : "";

  const { token } = await requireSession(next ? `${CONTACT_PATH}?next=${encodeURIComponent(next)}` : CONTACT_PATH);
  try {
    await updateContact.execute({
      contact: { phoneNumber: parsed.data.phoneNumber, isWhatsApp: formData.get("isWhatsApp") === "on" },
      token,
    });
  } catch (error) {
    return toErrorState(error, values);
  }

  revalidatePath(CONTACT_PATH);
  if (next) redirect(next);
  return { status: "success", message: "Numéro enregistré." };
}
