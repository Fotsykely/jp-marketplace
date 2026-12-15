"use client";

import { useActionState, useState } from "react";
import { TriangleAlert } from "lucide-react";

import { updateShopAction } from "@/app/_actions/shops";
import { SHOP_FIELD_LIMITS } from "@/app/_actions/shop-schema";
import { FormMessage } from "@/app/(auth)/_components/form-message";
import { ShopDetailsFields } from "@/app/_components/shop/shop-details-fields";
import { SlugField } from "@/app/_components/shop/slug-field";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { withSuccessToast } from "@/components/ui/with-success-toast";
import type { Shop } from "@/domain/shops/shop";
import { normalizeSlugInput, shopPath } from "@/domain/shops/shop-rules";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export function EditShopForm({ shop }: { shop: Shop }) {
  const [state, formAction] = useActionState(withSuccessToast(updateShopAction), IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  // L'adresse est pilotée par l'état (le champ vérifie sa disponibilité en direct) ; les autres champs gardent leur
  // valeur dans le DOM. Après une erreur, on reprend ce que l'utilisateur avait saisi ; sinon, la boutique enregistrée.
  const [slug, setSlug] = useState(values.slug ?? shop.slug);
  const slugChanged = normalizeSlugInput(slug) !== shop.slug && normalizeSlugInput(slug) !== "";

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="shopId" value={shop.id} />
      <FormMessage state={state} />

      <Field htmlFor="name" label="Nom de la boutique" error={errors.name}>
        <Input
          name="name"
          required
          maxLength={SHOP_FIELD_LIMITS.nameMax}
          autoComplete="off"
          defaultValue={values.name ?? shop.name}
          {...fieldAria("name", { error: errors.name })}
        />
      </Field>

      <SlugField value={slug} onChange={setSlug} error={errors.slug} currentSlug={shop.slug} />
      {/* Toujours dans le DOM : une région `aria-live` doit exister avant que son texte change pour être annoncée. */}
      <div aria-live="polite">
        {slugChanged ? (
          <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <span>
              Changer l&apos;adresse casse les anciens liens : <strong>{shopPath(shop.slug)}</strong> ne mènera plus nulle
              part, sans redirection. Préviens ceux à qui tu l&apos;as envoyée.
            </span>
          </p>
        ) : null}
      </div>

      <ShopDetailsFields
        errors={errors}
        defaults={{
          description: values.description ?? shop.description ?? "",
          city: values.city ?? shop.city ?? "",
          contactPhone: values.contactPhone ?? shop.contactPhone ?? "",
        }}
        cityHint="Laissée vide, ta vitrine n'affiche pas de ville."
      />

      <SubmitButton size="lg" pendingLabel="Enregistrement…">
        Enregistrer
      </SubmitButton>
    </form>
  );
}
