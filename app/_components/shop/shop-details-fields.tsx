import { SHOP_FIELD_LIMITS } from "@/app/_actions/shop-schema";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type DetailsField = "description" | "city" | "contactPhone";

/**
 * Description, ville et téléphone : les champs facultatifs, identiques à la création et à la modification.
 * `errors` et `defaults` sont indexés par nom de champ, comme `FormState`.
 */
export function ShopDetailsFields({
  errors,
  defaults,
  cityHint,
}: {
  errors: Partial<Record<DetailsField, string>>;
  defaults: Partial<Record<DetailsField, string>>;
  /** Ce qui se passe quand la ville reste vide : ça diffère entre la création et la modification. */
  cityHint?: string;
}) {
  return (
    <>
      <Field htmlFor="description" label="Description" error={errors.description} optional>
        <Textarea
          name="description"
          maxLength={SHOP_FIELD_LIMITS.descriptionMax}
          defaultValue={defaults.description}
          {...fieldAria("description", { error: errors.description })}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="city" label="Ville" error={errors.city} optional hint={cityHint}>
          <Input
            name="city"
            maxLength={SHOP_FIELD_LIMITS.cityMax}
            defaultValue={defaults.city}
            {...fieldAria("city", { error: errors.city, hint: Boolean(cityHint) })}
          />
        </Field>
        <Field
          htmlFor="contactPhone"
          label="Téléphone"
          error={errors.contactPhone}
          optional
          hint="Affiché publiquement sur ta vitrine."
        >
          <Input
            name="contactPhone"
            type="tel"
            inputMode="tel"
            maxLength={SHOP_FIELD_LIMITS.phoneMax}
            autoComplete="off"
            defaultValue={defaults.contactPhone}
            {...fieldAria("contactPhone", { error: errors.contactPhone, hint: true })}
          />
        </Field>
      </div>
    </>
  );
}
