"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { removeShopImageAction, uploadShopImageAction } from "@/app/_actions/shops";
import { ShopAvatar } from "@/components/shop/shop-avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ALLOWED_PHOTO_TYPES } from "@/domain/items/item-rules";
import type { ShopImageKind } from "@/domain/shops/shop";
import { SHOP_IMAGE_LIMITS, validateShopImage } from "@/domain/shops/shop-rules";

const COPY: Record<
  ShopImageKind,
  { title: string; help: string; updated: string; removed: string; removeLabel: string; confirmTitle: string; confirmText: string; keepLabel: string }
> = {
  logo: {
    title: "Logo",
    help: "Affiché en carré, recadré au centre : choisis une image à peu près carrée.",
    updated: "Logo mis à jour.",
    removed: "Logo retiré.",
    removeLabel: "Retirer le logo",
    confirmTitle: "Retirer le logo ?",
    confirmText: "Ta boutique s'affichera avec son initiale à la place. Cette action est définitive.",
    keepLabel: "Garder le logo",
  },
  banner: {
    title: "Bannière",
    help: "Affichée en bandeau large en haut de ta vitrine, recadrée au centre : choisis une image large.",
    updated: "Bannière mise à jour.",
    removed: "Bannière retirée.",
    removeLabel: "Retirer la bannière",
    confirmTitle: "Retirer la bannière ?",
    confirmText: "Ta vitrine s'affichera sans bandeau. Cette action est définitive.",
    keepLabel: "Garder la bannière",
  },
};

/**
 * Logo ou bannière d'une boutique. Chaque choix de fichier part tout de suite à l'API (comme les photos d'une annonce) :
 * le type et le poids sont contrôlés ici pour répondre sans attendre, l'API restant l'autorité.
 */
export function ShopImageField({
  shopId,
  kind,
  imageUrl,
  shopName,
}: {
  shopId: string;
  kind: ShopImageKind;
  imageUrl: string | null;
  shopName: string;
}) {
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const copy = COPY[kind];
  const inputId = `shop-${kind}-input`;
  const busy = pending || uploading;

  async function upload(file: File | undefined) {
    if (!file) return;
    const problem = validateShopImage(file, kind);
    if (problem) {
      toast.error(`${file.name} : ${problem}`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadShopImageAction(shopId, kind, formData);
      if (result.ok) toast.success(copy.updated);
      else toast.error(result.message);
    } finally {
      setUploading(false);
    }
  }

  function remove() {
    startTransition(async () => {
      const result = await removeShopImageAction(shopId, kind);
      if (result.ok) toast.success(copy.removed);
      else toast.error(result.message);
    });
  }

  return (
    <div role="group" aria-labelledby={`${inputId}-title`} className="flex flex-col gap-3">
      <h3 id={`${inputId}-title`} className="text-sm font-bold uppercase tracking-wide">
        {copy.title}
      </h3>

      {kind === "logo" ? (
        <ShopAvatar name={shopName} logoUrl={imageUrl} sizes="112px" className="size-28 text-5xl" />
      ) : (
        <div className="relative flex aspect-[4/1] w-full items-center justify-center border-2 border-ink bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={`Bannière de ${shopName}`}
              fill
              sizes="(min-width: 768px) 700px, 100vw"
              className="object-cover"
            />
          ) : (
            <span className="text-sm text-muted-fg">Aucune bannière</span>
          )}
        </div>
      )}

      <p className="text-sm text-muted-fg">
        {copy.help} JPEG, PNG ou WebP, {SHOP_IMAGE_LIMITS[kind].label} maximum.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          id={inputId}
          type="file"
          accept={ALLOWED_PHOTO_TYPES.join(",")}
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button asChild variant="outline" aria-disabled={busy}>
          <label htmlFor={inputId}>
            {uploading ? <Loader2 aria-hidden="true" className="motion-safe:animate-spin" /> : <ImagePlus aria-hidden="true" />}
            {uploading ? "Envoi…" : imageUrl ? "Remplacer l'image" : "Choisir une image"}
          </label>
        </Button>
        {imageUrl ? (
          <ConfirmDialog
            triggerLabel="Retirer"
            triggerIcon={<Trash2 aria-hidden="true" />}
            triggerAriaLabel={copy.removeLabel}
            disabled={busy}
            title={copy.confirmTitle}
            description={copy.confirmText}
            confirmLabel={copy.removeLabel}
            cancelLabel={copy.keepLabel}
            onConfirm={remove}
          />
        ) : null}
      </div>
    </div>
  );
}
