"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";

import { checkSlugAction, createShopAction } from "@/app/_actions/shops";
import { SHOP_FIELD_LIMITS } from "@/app/_actions/shop-schema";
import { FormMessage } from "@/app/(auth)/_components/form-message";
import { deriveSlugStatus, type CheckedSlug, type SlugStatus } from "@/app/_components/shop/slug-status";
import { Button } from "@/components/ui/button";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { SLUG_HELP, normalizeSlugInput, slugify, validateSlug } from "@/domain/shops/shop-rules";
import { IDLE_FORM_STATE } from "@/lib/form-state";

const CHECK_DELAY_MS = 400;

/**
 * Demande à l'API si le slug est libre, une fois la frappe terminée. Seuls les slugs bien formés partent :
 * les autres sont jugés sur place. Le résultat garde le slug qu'il concerne (voir `deriveSlugStatus`).
 */
function useSlugCheck(slug: string): CheckedSlug | null {
  const [checked, setChecked] = useState<CheckedSlug | null>(null);

  useEffect(() => {
    if (validateSlug(slug) !== null) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      const availability = await checkSlugAction(slug);
      if (!cancelled) setChecked({ slug, availability });
    }, CHECK_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug]);

  return checked;
}

function SlugStatusLine({ status, onUseSuggestion }: { status: SlugStatus; onUseSuggestion: (slug: string) => void }) {
  // Toujours dans le DOM : une région `aria-live` doit exister avant que son texte change pour être annoncée.
  return (
    <div id="slug-status" aria-live="polite" className="min-h-5 text-sm font-bold">
      {status.kind === "checking" ? (
        <p className="flex items-center gap-2 text-muted-fg">
          <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" /> Vérification…
        </p>
      ) : null}
      {status.kind === "available" ? (
        <p className="flex items-center gap-2">
          <CheckCircle2 aria-hidden="true" className="size-4" /> Cette adresse est disponible.
        </p>
      ) : null}
      {status.kind === "invalid" ? (
        <p className="flex items-center gap-2 text-danger">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" /> {status.message}
        </p>
      ) : null}
      {status.kind === "unavailable" ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-danger">
          <p className="flex items-center gap-2">
            <TriangleAlert aria-hidden="true" className="size-4 shrink-0" /> {status.message}
          </p>
          {status.suggestion ? (
            <Button type="button" variant="outline" size="sm" onClick={() => onUseSuggestion(status.suggestion as string)}>
              Utiliser « {status.suggestion} »
            </Button>
          ) : null}
        </div>
      ) : null}
      {status.kind === "unknown" ? (
        <p className="text-muted-fg">Vérification impossible pour l&apos;instant : tu pourras quand même valider.</p>
      ) : null}
    </div>
  );
}

export function CreateShopForm({ userName, userCity }: { userName: string; userCity: string | null }) {
  const [state, formAction] = useActionState(createShopAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  // Nom et adresse sont pilotés par l'état : l'adresse se propose toute seule tant qu'on ne l'a pas écrite soi-même.
  // Valeurs de départ : celles que le serveur a renvoyées après une erreur (page re-rendue avant l'hydratation, ou sans JS).
  const [name, setName] = useState(values.name ?? "");
  const [slug, setSlug] = useState(values.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(values.slug));

  const checked = useSlugCheck(normalizeSlugInput(slug));
  const slugStatus = deriveSlugStatus(normalizeSlugInput(slug), checked);

  function changeName(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function changeSlug(event: ChangeEvent<HTMLInputElement>) {
    setSlug(event.target.value.toLowerCase());
    setSlugEdited(true);
  }

  function applySuggestion(suggestion: string) {
    setSlug(suggestion);
    setSlugEdited(true);
  }

  const slugAria = fieldAria("slug", { error: errors.slug, hint: true });

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />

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

      <Field htmlFor="slug" label="Adresse de la boutique" error={errors.slug} hint={SLUG_HELP}>
        <div className="flex">
          <span
            aria-hidden="true"
            className="flex items-center border-2 border-r-0 border-ink bg-muted px-3 text-base font-bold"
          >
            /b/
          </span>
          <Input
            name="slug"
            required
            maxLength={60}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={slug}
            onChange={changeSlug}
            {...slugAria}
            aria-describedby={[slugAria["aria-describedby"], "slug-status"].filter(Boolean).join(" ")}
          />
        </div>
        <SlugStatusLine status={slugStatus} onUseSuggestion={applySuggestion} />
      </Field>

      <Field htmlFor="description" label="Description" error={errors.description} optional>
        <Textarea
          name="description"
          maxLength={SHOP_FIELD_LIMITS.descriptionMax}
          defaultValue={values.description}
          {...fieldAria("description", { error: errors.description })}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          htmlFor="city"
          label="Ville"
          error={errors.city}
          optional
          hint={userCity ? `Laissée vide, ta ville de compte est utilisée (${userCity}).` : undefined}
        >
          <Input
            name="city"
            maxLength={SHOP_FIELD_LIMITS.cityMax}
            defaultValue={values.city}
            {...fieldAria("city", { error: errors.city, hint: Boolean(userCity) })}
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
            defaultValue={values.contactPhone}
            {...fieldAria("contactPhone", { error: errors.contactPhone, hint: true })}
          />
        </Field>
      </div>

      <SubmitButton size="lg" pendingLabel="Création…">
        Créer ma boutique
      </SubmitButton>
    </form>
  );
}
