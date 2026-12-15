"use client";

import { useActionState, useState } from "react";

import { createShopAction } from "@/app/_actions/shops";
import { SHOP_FIELD_LIMITS } from "@/app/_actions/shop-schema";
import { FormMessage } from "@/app/(auth)/_components/form-message";
import { ShopDetailsFields } from "@/app/_components/shop/shop-details-fields";
import { SlugField } from "@/app/_components/shop/slug-field";
import { Button } from "@/components/ui/button";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { slugify } from "@/domain/shops/shop-rules";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export function CreateShopForm({
  userName,
  userCity,
  thenSell,
}: {
  userName: string;
  userCity: string | null;
  /** Venu de « Vendre » : après la création, on y retourne au lieu d'aller sur « Mes boutiques ». */
  thenSell?: boolean;
}) {
  const [state, formAction] = useActionState(createShopAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  // Nom et adresse sont pilotés par l'état : l'adresse se propose toute seule tant qu'on ne l'a pas écrite soi-même.
  // Valeurs de départ : celles que le serveur a renvoyées après une erreur (page re-rendue avant l'hydratation, ou sans JS).
  const [name, setName] = useState(values.name ?? "");
  const [slug, setSlug] = useState(values.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(values.slug));

  function changeName(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function changeSlug(value: string) {
    setSlug(value);
    setSlugEdited(true);
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      {thenSell ? <input type="hidden" name="apres" value="vendre" /> : null}

      <Field htmlFor="name" label="Nom de la boutique" error={errors.name}>
        <Input
          name="name"
          required
          maxLength={SHOP_FIELD_LIMITS.nameMax}
          autoComplete="off"
          value={name}
          onChange={(event) => changeName(event.target.value)}
          {...fieldAria("name", { error: errors.name })}
        />
        <div>
          <Button type="button" variant="outline" size="sm" onClick={() => changeName(userName)}>
            Utiliser mon nom ({userName})
          </Button>
        </div>
      </Field>

      <SlugField value={slug} onChange={changeSlug} error={errors.slug} />

      <ShopDetailsFields
        errors={errors}
        defaults={values}
        cityHint={userCity ? `Laissée vide, ta ville de compte est utilisée (${userCity}).` : undefined}
      />

      <SubmitButton size="lg" pendingLabel="Création…">
        Créer ma boutique
      </SubmitButton>
    </form>
  );
}
