import { z } from "zod";

import { isPlausiblePhone } from "@/domain/users/phone";

export const CONTACT_FIELDS = ["phoneNumber"] as const;

/** Le numéro est privé : seule l'autre personne d'une réservation le voit. La case WhatsApp se lit à part (cochée = « on »). */
export const contactSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .refine(isPlausiblePhone, "Numéro invalide : au moins 8 chiffres, avec des espaces ou un + si besoin."),
});
