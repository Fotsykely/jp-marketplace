import { z } from "zod";

const trimmed = (message: string) => z.string().trim().min(1, message);

export const loginSchema = z.object({
  login: trimmed("Saisis ton pseudo ou ton e-mail."),
  password: z.string().min(1, "Saisis ton mot de passe."),
});

export const PASSWORD_HINT =
  "8 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.";

export const registerSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(3, "Le pseudo doit faire au moins 3 caractères.")
    .max(50, "Le pseudo ne peut pas dépasser 50 caractères."),
  email: z.string().trim().pipe(z.email("Saisis une adresse e-mail valide.")),
  password: z
    .string()
    .min(8, "Le mot de passe doit faire au moins 8 caractères.")
    .regex(/[A-Z]/, "Ajoute au moins une majuscule.")
    .regex(/[a-z]/, "Ajoute au moins une minuscule.")
    .regex(/\d/, "Ajoute au moins un chiffre.")
    .regex(/[^A-Za-z0-9]/, "Ajoute au moins un caractère spécial."),
  city: z
    .string()
    .trim()
    .max(100, "La ville ne peut pas dépasser 100 caractères.")
    .transform((value) => (value === "" ? null : value)),
});
