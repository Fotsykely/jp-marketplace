import { z } from "zod";

const trimmed = (message: string) => z.string().trim().min(1, message);

export const loginSchema = z.object({
  login: trimmed("Saisis ton pseudo ou ton e-mail."),
  password: z.string().min(1, "Saisis ton mot de passe."),
});

export const PASSWORD_HINT =
  "8 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.";

/** Les règles de l'API (Identity), vérifiées ici pour répondre avant l'aller-retour. Partagé par l'inscription et la réinitialisation. */
const passwordRules = z
  .string()
  .min(8, "Le mot de passe doit faire au moins 8 caractères.")
  .regex(/[A-Z]/, "Ajoute au moins une majuscule.")
  .regex(/[a-z]/, "Ajoute au moins une minuscule.")
  .regex(/\d/, "Ajoute au moins un chiffre.")
  .regex(/[^A-Za-z0-9]/, "Ajoute au moins un caractère spécial.");

const userNameRules = z
  .string()
  .trim()
  .min(3, "Le pseudo doit faire au moins 3 caractères.")
  .max(50, "Le pseudo ne peut pas dépasser 50 caractères.");

const cityRules = z
  .string()
  .trim()
  .max(100, "La ville ne peut pas dépasser 100 caractères.")
  .transform((value) => (value === "" ? null : value));

export const registerSchema = z.object({
  userName: userNameRules,
  email: z.string().trim().pipe(z.email("Saisis une adresse e-mail valide.")),
  password: passwordRules,
  city: cityRules,
});

/** L'écran « Choisis ton pseudo » d'une première connexion avec Google : mêmes règles que l'inscription. */
export const googleSignUpSchema = z.object({
  userName: userNameRules,
  city: cityRules,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().pipe(z.email("Saisis une adresse e-mail valide.")),
});

export const INVALID_RESET_LINK_MESSAGE = "Ce lien est invalide ou a expiré. Demande-en un nouveau.";
export const INVALID_CONFIRMATION_LINK_MESSAGE =
  "Ce lien est invalide ou a expiré. Connecte-toi, puis demande un nouveau lien dans « Sécurité ».";

/**
 * Les deux valeurs d'un lien reçu par e-mail (réinitialisation, confirmation) : id du compte (GUID) et jeton.
 * Sert aussi aux pages, avant d'afficher le formulaire.
 */
export const accountLinkSchema = z.object({
  uid: z.uuid(),
  token: z.string().min(1),
});

export const resetPasswordSchema = accountLinkSchema
  .extend({
    password: passwordRules,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne sont pas identiques.",
  });
