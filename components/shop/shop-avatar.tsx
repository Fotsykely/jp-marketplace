import Image from "next/image";

import { cn } from "@/lib/utils";

/** Logo de la boutique, ou sa première lettre quand elle n'en a pas. Le nom est toujours affiché à côté : alt vide. */
export function ShopAvatar({
  name,
  logoUrl,
  className,
  sizes = "64px",
}: {
  name: string;
  logoUrl: string | null;
  className?: string;
  /** Largeur d'affichage, pour que `next/image` choisisse la bonne taille quand l'avatar dépasse le 64 px par défaut. */
  sizes?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-brand text-xl font-bold text-ink",
        className,
      )}
    >
      {logoUrl ? (
        <Image src={logoUrl} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "?"}</span>
      )}
    </div>
  );
}
