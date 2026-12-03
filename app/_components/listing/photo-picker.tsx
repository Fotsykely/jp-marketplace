"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTOS_PER_ITEM, validatePhotoFile } from "@/domain/items/item-rules";

type PickedPhoto = { file: File; previewUrl: string };

/** Sélection de photos avant l'envoi : contrôle type, poids et nombre, comme l'API. */
export function PhotoPicker({
  onChange,
  disabled,
}: {
  onChange: (files: File[]) => void;
  disabled?: boolean;
}) {
  const [picked, setPicked] = useState<PickedPhoto[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const previewUrls = useRef<Set<string>>(new Set());

  // À la fermeture de la page, on libère les aperçus restants.
  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function commit(next: PickedPhoto[]) {
    setPicked(next);
    onChange(next.map((photo) => photo.file));
  }

  function addFiles(selected: FileList | null) {
    if (!selected) return;
    const next = [...picked];
    const rejected: string[] = [];
    for (const file of selected) {
      const problem = validatePhotoFile(file, next.length);
      if (problem) {
        rejected.push(`${file.name} : ${problem}`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      next.push({ file, previewUrl });
    }
    setProblems(rejected);
    commit(next);
  }

  function remove(index: number) {
    const removed = picked[index];
    if (removed) {
      URL.revokeObjectURL(removed.previewUrl);
      previewUrls.current.delete(removed.previewUrl);
    }
    commit(picked.filter((_, position) => position !== index));
  }

  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      <legend className="text-sm font-bold uppercase tracking-wide">
        Photos <span className="font-medium normal-case tracking-normal text-muted-fg">(optionnel)</span>
      </legend>
      <p className="text-sm text-muted-fg">
        Jusqu&apos;à {MAX_PHOTOS_PER_ITEM} photos, JPEG, PNG ou WebP, 5 Mo maximum chacune. La première sert de couverture.
      </p>
      {picked.length > 0 ? (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {picked.map((photo, index) => (
            <li key={photo.previewUrl} className="relative aspect-square border-2 border-ink bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:), non optimisable par next/image */}
              <img src={photo.previewUrl} alt={`Photo ${index + 1}`} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Retirer la photo ${index + 1}`}
                className="absolute top-1 right-1 inline-flex size-9 items-center justify-center border-2 border-ink bg-paper hover:bg-brand"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {problems.length > 0 ? (
        <ul role="alert" className="flex flex-col gap-1 text-sm font-bold text-danger">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}
      {picked.length < MAX_PHOTOS_PER_ITEM ? (
        <div>
          <input
            id="photo-input"
            type="file"
            multiple
            accept={ALLOWED_PHOTO_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <Button asChild variant="outline">
            <label htmlFor="photo-input">
              <ImagePlus aria-hidden="true" /> Ajouter des photos
            </label>
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}
