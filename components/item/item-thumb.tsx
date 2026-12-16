import Image from "next/image";
import { ImageOff } from "lucide-react";

/** Miniature d'un article dans une liste (photo de couverture, ou une icône quand il n'y en a pas). */
export function ItemThumb({ photoUrl }: { photoUrl: string | null }) {
  return (
    <div className="relative h-20 w-16 shrink-0 border-2 border-ink bg-muted">
      {photoUrl ? (
        <Image src={photoUrl} alt="" fill sizes="64px" className="object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-fg">
          <ImageOff aria-hidden="true" className="size-6" />
          <span className="sr-only">Pas de photo</span>
        </div>
      )}
    </div>
  );
}
