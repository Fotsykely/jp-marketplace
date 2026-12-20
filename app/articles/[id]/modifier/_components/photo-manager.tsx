"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deletePhotoAction, uploadPhotoAction } from "@/app/_actions/listings";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTOS_PER_ITEM, validatePhotoFile } from "@/domain/items/item-rules";
import type { ItemPhoto } from "@/domain/items/item";

/** Gestion immédiate des photos d'une annonce existante : chaque ajout ou retrait part tout de suite à l'API. */
export function PhotoManager({ itemId, photos }: { itemId: string; photos: readonly ItemPhoto[] }) {
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);

  function remove(photoId: number) {
    startTransition(async () => {
      const result = await deletePhotoAction(itemId, photoId);
      if (result.ok) toast.success("Photo retirée.");
      else toast.error(result.message);
    });
  }

  async function addFiles(selected: FileList | null) {
    if (!selected) return;
    setUploading(true);
    let count = photos.length;
    for (const file of selected) {
      const problem = validatePhotoFile(file, count);
      if (problem) {
        toast.error(`${file.name} : ${problem}`);
        continue;
      }
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadPhotoAction(itemId, formData);
      if (result.ok) {
        count += 1;
        toast.success(`${file.name} ajoutée.`);
      } else {
        toast.error(`${file.name} : ${result.message}`);
      }
    }
    setUploading(false);
  }

  const busy = pending || uploading;

  return (
    <section aria-labelledby="titre-photos" className="flex flex-col gap-4">
      <h2 id="titre-photos" className="text-2xl font-bold uppercase tracking-tight">
        Photos ({photos.length}/{MAX_PHOTOS_PER_ITEM})
      </h2>
      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.id} className="flex flex-col gap-2">
              <div className="relative aspect-square border-2 border-ink bg-muted">
                <Image src={photo.url} alt={`Photo ${index + 1}`} fill sizes="(min-width: 768px) 20vw, 40vw" className="object-cover" />
              </div>
              <ConfirmDialog
                triggerLabel="Retirer"
                triggerIcon={<Trash2 aria-hidden="true" />}
                triggerAriaLabel={`Retirer la photo ${index + 1}`}
                triggerSize="sm"
                disabled={busy}
                title="Retirer cette photo ?"
                description="La photo n'apparaîtra plus sur l'annonce. Cette action est définitive."
                confirmLabel="Retirer la photo"
                cancelLabel="Garder la photo"
                onConfirm={() => remove(photo.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-muted-fg">Aucune photo pour l&apos;instant.</p>
      )}
      {photos.length < MAX_PHOTOS_PER_ITEM ? (
        <div>
          <input
            id="photo-add"
            type="file"
            multiple
            accept={ALLOWED_PHOTO_TYPES.join(",")}
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <Button asChild variant="outline" aria-disabled={busy}>
            <label htmlFor="photo-add">
              {uploading ? <Loader2 aria-hidden="true" className="motion-safe:animate-spin" /> : <ImagePlus aria-hidden="true" />}
              {uploading ? "Envoi…" : "Ajouter des photos"}
            </label>
          </Button>
          <p className="mt-2 text-sm text-muted-fg">JPEG, PNG ou WebP, 5 Mo maximum chacune.</p>
        </div>
      ) : null}
    </section>
  );
}
