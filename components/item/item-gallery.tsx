"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

export function ItemGallery({ photoUrls, title }: { photoUrls: readonly string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const current = photoUrls[selected];

  if (!current) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center border-2 border-ink bg-muted text-muted-fg shadow-brutal">
        <ImageOff aria-hidden="true" className="size-14" />
        <span className="sr-only">Cet article n&apos;a pas de photo</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[4/5] border-2 border-ink bg-muted shadow-brutal">
        <Image
          key={current}
          src={current}
          alt={`${title} — photo ${selected + 1} sur ${photoUrls.length}`}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          preload={selected === 0}
          className="object-cover"
        />
      </div>
      {photoUrls.length > 1 ? (
        <ul className="grid grid-cols-5 gap-3 sm:grid-cols-6" aria-label="Photos de l'article">
          {photoUrls.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Voir la photo ${index + 1}`}
                aria-current={index === selected}
                className={cn(
                  "relative block aspect-square w-full border-2 border-ink bg-muted",
                  index === selected ? "shadow-brutal-sm outline-3 outline-offset-2" : "opacity-70 hover:opacity-100",
                )}
              >
                <Image src={url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
