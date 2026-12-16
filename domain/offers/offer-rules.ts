import type { OfferParty } from "./offer";

/**
 * Règles d'un prix proposé en réponse à une offre. Elles reprennent celles de l'API (qui reste l'arbitre) pour
 * afficher l'erreur tout de suite, en tutoyant : le vendeur monte depuis le prix de l'acheteur, l'acheteur descend depuis
 * celui du vendeur, et personne n'atteint le prix demandé (pour cela, il y a « Réserver »).
 */
export function validateCounterAmount(
  amount: number,
  context: { by: OfferParty; price: number; otherAmount: number },
): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "Saisis un montant supérieur à 0.";
  if (amount >= context.price) return "Le prix doit rester inférieur au prix demandé.";
  if (context.by === "Seller" && amount <= context.otherAmount) {
    return "Ta contre-offre doit être supérieure à l'offre de l'acheteur.";
  }
  if (context.by === "Buyer" && amount >= context.otherAmount) {
    return "Ta proposition doit être inférieure à la contre-offre du vendeur.";
  }
  return null;
}
