import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CategoryNode } from "@/domain/categories/category";
import { CONDITIONS } from "@/domain/items/item";
import { APP_CURRENCY } from "@/lib/format";
import { CONDITION_LABELS } from "@/lib/labels";

export type ListingValues = Partial<
  Record<"title" | "description" | "price" | "brand" | "size" | "condition" | "categoryId" | "shopId", string>
>;

/** Champs communs à la création et à la modification d'une annonce. */
export function ListingFields({
  categories,
  values,
  errors,
}: {
  categories: readonly CategoryNode[];
  values: ListingValues;
  errors: Record<string, string>;
}) {
  return (
    <>
      <Field htmlFor="title" label="Titre" error={errors.title}>
        <Input name="title" required maxLength={100} defaultValue={values.title} {...fieldAria("title", { error: errors.title })} />
      </Field>
      <Field
        htmlFor="description"
        label="Description"
        error={errors.description}
        hint="Taille réelle, défauts éventuels, matière… (10 caractères minimum)"
      >
        <Textarea
          name="description"
          required
          maxLength={2000}
          defaultValue={values.description}
          {...fieldAria("description", { error: errors.description, hint: true })}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="categoryId" label="Catégorie" error={errors.categoryId}>
          <Select name="categoryId" required defaultValue={values.categoryId ?? ""} {...fieldAria("categoryId", { error: errors.categoryId })}>
            <option value="" disabled>
              Choisis une catégorie
            </option>
            {categories.map((parent) =>
              parent.children.length > 0 ? (
                <optgroup key={parent.id} label={parent.name}>
                  {parent.children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name}
                    </option>
                  ))}
                </optgroup>
              ) : (
                <option key={parent.id} value={parent.id}>
                  {parent.name}
                </option>
              ),
            )}
          </Select>
        </Field>
        <Field htmlFor="condition" label="État" error={errors.condition}>
          <Select name="condition" required defaultValue={values.condition ?? ""} {...fieldAria("condition", { error: errors.condition })}>
            <option value="" disabled>
              Choisis l&apos;état
            </option>
            {CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {CONDITION_LABELS[condition]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field htmlFor="price" label={`Prix (${APP_CURRENCY})`} error={errors.price}>
          <Input
            name="price"
            inputMode="decimal"
            autoComplete="off"
            required
            defaultValue={values.price}
            {...fieldAria("price", { error: errors.price })}
          />
        </Field>
        <Field htmlFor="brand" label="Marque" error={errors.brand} optional>
          <Input name="brand" maxLength={50} defaultValue={values.brand} {...fieldAria("brand", { error: errors.brand })} />
        </Field>
        <Field htmlFor="size" label="Taille" error={errors.size} optional>
          <Input name="size" maxLength={20} defaultValue={values.size} {...fieldAria("size", { error: errors.size })} />
        </Field>
      </div>
    </>
  );
}
