"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";

import { checkSlugAction } from "@/app/_actions/shops";
import { deriveSlugStatus, type CheckedSlug, type SlugStatus } from "@/app/_components/shop/slug-status";
import { Button } from "@/components/ui/button";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SLUG_HELP, normalizeSlugInput, validateSlug } from "@/domain/shops/shop-rules";

const CHECK_DELAY_MS = 400;

/**
 * Demande à l'API si le slug est libre, une fois la frappe terminée. Seuls les slugs bien formés partent :
 * les autres sont jugés sur place. Le résultat garde le slug qu'il concerne (voir `deriveSlugStatus`).
 * L'adresse actuelle d'une boutique (`currentSlug`) ne part jamais : l'API la dirait prise, par la boutique elle-même.
 */
function useSlugCheck(slug: string, currentSlug: string | undefined): CheckedSlug | null {
  const [checked, setChecked] = useState<CheckedSlug | null>(null);

  useEffect(() => {
    if (validateSlug(slug) !== null || slug === currentSlug) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      const availability = await checkSlugAction(slug);
      if (!cancelled) setChecked({ slug, availability });
    }, CHECK_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, currentSlug]);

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

/**
 * Champ « adresse de la boutique » (`/b/…`) avec vérification en direct. Contrôlé : le formulaire garde la valeur,
 * car à la création il la propose lui-même à partir du nom.
 */
export function SlugField({
  value,
  onChange,
  error,
  currentSlug,
}: {
  value: string;
  /** Appelé à chaque saisie, et quand l'utilisateur prend la suggestion de l'API (toujours en minuscules). */
  onChange: (slug: string) => void;
  error?: string;
  /** Modification : l'adresse que la boutique possède déjà. */
  currentSlug?: string;
}) {
  const slug = normalizeSlugInput(value);
  const checked = useSlugCheck(slug, currentSlug);
  const status = deriveSlugStatus(slug, checked, currentSlug);
  const aria = fieldAria("slug", { error, hint: true });

  return (
    <Field htmlFor="slug" label="Adresse de la boutique" error={error} hint={SLUG_HELP}>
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
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase())}
          {...aria}
          aria-describedby={[aria["aria-describedby"], "slug-status"].filter(Boolean).join(" ")}
        />
      </div>
      <SlugStatusLine status={status} onUseSuggestion={onChange} />
    </Field>
  );
}
