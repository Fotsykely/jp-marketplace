/** Noms des champs du formulaire d'annonce. À part du schéma, pour que le navigateur n'ait pas à charger zod. */
export const LISTING_FIELDS = [
  "title",
  "description",
  "price",
  "brand",
  "size",
  "condition",
  "categoryId",
  "shopId",
] as const;
