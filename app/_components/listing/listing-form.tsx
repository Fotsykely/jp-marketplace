"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { LISTING_FIELDS } from "@/app/_actions/listing-field-names";
import { createListingAction, updateListingAction, uploadPhotoAction } from "@/app/_actions/listings";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import type { CategoryNode } from "@/domain/categories/category";
import type { ItemDetail } from "@/domain/items/item";
import { IDLE_FORM_STATE, type FormState } from "@/lib/form-state";
import { isReturnablePage, readPreviousUrl } from "@/lib/previous-page";
import { hasUnsavedChanges } from "@/lib/unsaved-changes";
import { CancelListingButton } from "./cancel-listing-button";
import { ListingFields, type ListingValues } from "./listing-fields";
import { PhotoPicker } from "./photo-picker";
import { ShopField, type ShopChoice } from "./shop-field";

type UploadState = "waiting" | "uploading" | "done" | "failed";

function FormMessage({ state }: { state: FormState }) {
  if (state.status !== "error") return null;
  return (
    <p role="alert" className="border-2 border-danger bg-paper p-3 text-sm font-bold text-danger">
      {state.message}
    </p>
  );
}

type CreateListingFormProps = {
  categories: readonly CategoryNode[];
  /** Les boutiques actives du vendeur (une annonce ne se publie pas dans une boutique en pause). */
  shops: readonly ShopChoice[];
  /** Boutique présélectionnée : celle d'où l'on vient, ou la seule disponible. */
  defaultShopId?: string;
};

/**
 * Abandonner un formulaire le remonte à neuf (`key`) : Next garde en mémoire les pages quittées, et le brouillon
 * abandonné réapparaîtrait à la visite suivante.
 */
export function CreateListingForm(props: CreateListingFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(0);

  function leave() {
    setDraft((current) => current + 1);
    if (isReturnablePage(readPreviousUrl(), window.location.href)) router.back();
    else router.push("/compte/boutiques");
  }

  return <CreateListingDraft key={draft} {...props} onLeave={leave} />;
}

function CreateListingDraft({
  categories,
  shops,
  defaultShopId,
  onLeave,
}: CreateListingFormProps & { onLeave: () => void }) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(IDLE_FORM_STATE);
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<"editing" | "saving" | "uploading" | "partial">("editing");
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const busy = phase === "saving" || phase === "uploading";
  const errors = state.status === "error" ? state.fieldErrors : {};
  const values: ListingValues = state.status === "error" ? state.values : {};

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    setPhase("saving");
    const result = await createListingAction(IDLE_FORM_STATE, formData);
    if (result.status !== "created") {
      setState(result);
      setPhase("editing");
      return;
    }

    setCreatedId(result.itemId);
    if (files.length === 0) {
      toast.success("Annonce publiée !");
      router.push(`/articles/${result.itemId}`);
      return;
    }

    // Les photos partent une par une : une requête de plusieurs dizaines de Mo dépasserait la limite des Server Actions.
    setPhase("uploading");
    setUploads(files.map(() => "waiting"));
    let failures = 0;
    for (const [index, file] of files.entries()) {
      setUploads((current) => current.map((entry, position) => (position === index ? "uploading" : entry)));
      const upload = new FormData();
      upload.append("file", file);
      const outcome = await uploadPhotoAction(result.itemId, upload);
      if (!outcome.ok) {
        failures += 1;
        toast.error(`${file.name} : ${outcome.message}`);
      }
      setUploads((current) =>
        current.map((entry, position) => (position === index ? (outcome.ok ? "done" : "failed") : entry)),
      );
    }

    if (failures === 0) {
      toast.success("Annonce publiée !");
      router.push(`/articles/${result.itemId}`);
    } else {
      setPhase("partial");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <fieldset disabled={busy} className="flex flex-col gap-5">
        <ShopField shops={shops} defaultValue={values.shopId ?? defaultShopId} error={errors.shopId} />
        <ListingFields categories={categories} values={values} errors={errors} />
        <PhotoPicker onChange={setFiles} disabled={busy || phase === "partial"} />
      </fieldset>

      {phase === "uploading" || phase === "partial" ? (
        <ul aria-live="polite" className="flex flex-col gap-2 border-2 border-ink bg-muted p-4">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-3 text-sm font-bold">
              {uploads[index] === "done" ? <CheckCircle2 aria-hidden="true" className="size-4" /> : null}
              {uploads[index] === "uploading" ? <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : null}
              {uploads[index] === "failed" ? <TriangleAlert aria-hidden="true" className="size-4 text-danger" /> : null}
              <span className="truncate">{file.name}</span>
              <span className="ml-auto font-medium text-muted-fg">
                {uploads[index] === "done" ? "Envoyée" : uploads[index] === "failed" ? "Échec" : uploads[index] === "uploading" ? "Envoi…" : "En attente"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {phase === "partial" && createdId ? (
        <div className="flex flex-col gap-3 border-2 border-danger bg-paper p-4">
          <p role="alert" className="text-base font-bold text-danger">
            Ton annonce est publiée, mais certaines photos n&apos;ont pas pu être envoyées. Tu peux les ajouter depuis la
            modification de l&apos;annonce.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href={`/articles/${createdId}/modifier`}>Ajouter les photos manquantes</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/articles/${createdId}`}>Voir l&apos;annonce</Link>
            </Button>
          </div>
        </div>
      ) : (
        <FormButtons>
          <CancelListingButton
            hasChanges={(current) => files.length > 0 || hasUnsavedChanges(LISTING_FIELDS, { shopId: defaultShopId }, current)}
            warning="Ton annonce n'est pas publiée : ce que tu as saisi sera perdu, photos comprises."
            onLeave={onLeave}
            disabled={busy}
          />
          <SubmitButtonLike busy={busy} phase={phase} />
        </FormButtons>
      )}
    </form>
  );
}

/** « Annuler » à gauche de l'action principale ; en dessous sur mobile. */
function FormButtons({ children }: { children: ReactNode }) {
  return <div className="flex flex-col-reverse gap-3 sm:flex-row">{children}</div>;
}

function SubmitButtonLike({ busy, phase }: { busy: boolean; phase: string }) {
  return (
    <Button type="submit" size="lg" disabled={busy} aria-busy={busy} className="sm:flex-1">
      {busy ? <Loader2 aria-hidden="true" className="motion-safe:animate-spin" /> : null}
      {phase === "saving" ? "Publication…" : phase === "uploading" ? "Envoi des photos…" : "Publier l'annonce"}
    </Button>
  );
}

type EditListingFormProps = {
  categories: readonly CategoryNode[];
  item: ItemDetail;
  /** Les boutiques où l'article peut se trouver : les actives, plus la sienne même en pause. */
  shops: readonly ShopChoice[];
  /** La boutique actuelle de l'article (inconnue : on n'en propose aucune de présélectionnée, il reste où il est). */
  currentShopId?: string;
};

/** Même remise à neuf que `CreateListingForm` quand on abandonne ses modifications. */
export function EditListingForm(props: EditListingFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(0);

  function leave() {
    setDraft((current) => current + 1);
    router.push(`/articles/${props.item.id}`);
  }

  return <EditListingDraft key={draft} {...props} onLeave={leave} />;
}

function EditListingDraft({
  categories,
  item,
  shops,
  currentShopId,
  onLeave,
}: EditListingFormProps & { onLeave: () => void }) {
  const [state, formAction, pending] = useActionState(updateListingAction, IDLE_FORM_STATE);
  const errors = state.status === "error" ? state.fieldErrors : {};
  const savedValues: ListingValues = {
    title: item.title,
    description: item.description,
    price: String(item.price),
    brand: item.brand ?? "",
    size: item.size ?? "",
    condition: item.condition,
    categoryId: String(item.category.id),
    shopId: currentShopId ?? "",
  };
  const values: ListingValues = state.status === "error" ? state.values : savedValues;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="itemId" value={item.id} />
      <FormMessage state={state} />
      <ShopField
        shops={shops}
        defaultValue={values.shopId}
        error={errors.shopId}
        hint="Choisir une autre boutique y déplace l'annonce."
      />
      <ListingFields categories={categories} values={values} errors={errors} />
      <FormButtons>
        <CancelListingButton
          hasChanges={(current) => hasUnsavedChanges(LISTING_FIELDS, savedValues, current)}
          warning="Tes modifications ne sont pas enregistrées : elles seront perdues."
          onLeave={onLeave}
          disabled={pending}
        />
        <SubmitButton size="lg" pendingLabel="Enregistrement…" className="sm:flex-1">
          Enregistrer les modifications
        </SubmitButton>
      </FormButtons>
    </form>
  );
}
