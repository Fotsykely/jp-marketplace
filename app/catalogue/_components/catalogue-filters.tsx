import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { CategoryNode } from "@/domain/categories/category";
import { CONDITIONS, ITEM_SORTS } from "@/domain/items/item";
import { CONDITION_LABELS, SORT_LABELS } from "@/lib/labels";
import { countActiveFilters, type CatalogueQuery } from "../search-params";

/** Formulaire GET : fonctionne sans JavaScript. `idPrefix` évite les ids en double (bureau + feuille mobile). */
export function CatalogueFilters({
  query,
  tree,
  idPrefix,
}: {
  query: CatalogueQuery;
  tree: readonly CategoryNode[];
  idPrefix: string;
}) {
  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <form action="/catalogue" className="flex flex-col gap-4">
      <Field htmlFor={id("q")} label="Recherche">
        <Input id={id("q")} name="q" type="search" defaultValue={query.q} placeholder="Robe, Nike, 42…" />
      </Field>
      <Field htmlFor={id("categorie")} label="Catégorie">
        <Select id={id("categorie")} name="categorie" defaultValue={query.categorie ?? ""}>
          <option value="">Toutes les catégories</option>
          {tree.map((parent) => (
            <optgroup key={parent.id} label={parent.name}>
              <option value={parent.slug}>Tout {parent.name}</option>
              {parent.children.map((child) => (
                <option key={child.id} value={child.slug}>
                  {child.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </Field>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-bold uppercase tracking-wide">Prix</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={id("prix_min")} className="sr-only">
              Prix minimum
            </label>
            <Input
              id={id("prix_min")}
              name="prix_min"
              inputMode="decimal"
              placeholder="Min"
              defaultValue={query.prixMin}
            />
          </div>
          <div>
            <label htmlFor={id("prix_max")} className="sr-only">
              Prix maximum
            </label>
            <Input
              id={id("prix_max")}
              name="prix_max"
              inputMode="decimal"
              placeholder="Max"
              defaultValue={query.prixMax}
            />
          </div>
        </div>
      </fieldset>
      <Field htmlFor={id("etat")} label="État">
        <Select id={id("etat")} name="etat" defaultValue={query.etat ?? ""}>
          <option value="">Tous les états</option>
          {CONDITIONS.map((condition) => (
            <option key={condition} value={condition}>
              {CONDITION_LABELS[condition]}
            </option>
          ))}
        </Select>
      </Field>
      <Field htmlFor={id("tri")} label="Trier par">
        <Select id={id("tri")} name="tri" defaultValue={query.tri}>
          {ITEM_SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Appliquer</Button>
        {countActiveFilters(query) > 0 || query.tri !== "newest" ? (
          <Link href="/catalogue" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
            Réinitialiser
          </Link>
        ) : null}
      </div>
    </form>
  );
}
