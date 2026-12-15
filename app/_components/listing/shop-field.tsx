import { Field, fieldAria } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import type { Shop } from "@/domain/shops/shop";

export type ShopChoice = Pick<Shop, "id" | "name" | "status">;

/**
 * Boutique de l'annonce. À la création c'est un choix obligatoire (l'API refuse un article sans boutique) ;
 * à la modification, laisser la valeur proposée ne déplace rien, en choisir une autre déplace l'article.
 */
export function ShopField({
  shops,
  defaultValue,
  error,
  hint,
}: {
  shops: readonly ShopChoice[];
  defaultValue?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <Field htmlFor="shopId" label="Boutique" error={error} hint={hint}>
      <Select
        name="shopId"
        required
        defaultValue={defaultValue ?? ""}
        {...fieldAria("shopId", { error, hint: Boolean(hint) })}
      >
        <option value="" disabled>
          Choisis une boutique
        </option>
        {shops.map((shop) => (
          // Le statut est dit en toutes lettres : une boutique en pause n'est jamais signalée par la seule couleur.
          <option key={shop.id} value={shop.id}>
            {shop.name}
            {shop.status === "Paused" ? " (en pause)" : ""}
          </option>
        ))}
      </Select>
    </Field>
  );
}
