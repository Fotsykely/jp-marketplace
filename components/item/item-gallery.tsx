"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { slideIndexAt } from "@/lib/slide-index";
import { cn } from "@/lib/utils";

export function ItemGallery({ photoUrls, title }: { photoUrls: readonly string[]; title: string }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState(0);
  const count = photoUrls.length;

  if (count === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center border-2 border-ink bg-muted text-muted-fg shadow-brutal">
        <ImageOff aria-hidden="true" className="size-14" />
        <span className="sr-only">Cet article n&apos;a pas de photo</span>
      </div>
    );
  }

  const hasSeveral = count > 1;

  // `selected` se met à jour tout seul via `onScroll` : on ne fait ici que déplacer la piste.
  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.min(Math.max(index, 0), count - 1);
    track.scrollTo({ left: target * track.clientWidth });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(selected - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(selected + 1);
    }
  }

  return (
    <section aria-roledescription="carrousel" aria-label="Photos de l'article" className="flex flex-col gap-4">
      <div className="relative aspect-[4/5] border-2 border-ink bg-muted shadow-brutal">
        <ul
          ref={trackRef}
          tabIndex={hasSeveral ? 0 : undefined}
          onScroll={(event) => {
            const track = event.currentTarget;
            setSelected(slideIndexAt(track.scrollLeft, track.clientWidth, count));
          }}
          onKeyDown={hasSeveral ? handleKeyDown : undefined}
          className={cn(
            "flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth",
            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "focus-visible:-outline-offset-4",
          )}
        >
          {photoUrls.map((url, index) => (
            <li key={url} className="relative size-full shrink-0 snap-center snap-always">
              <Image
                src={url}
                alt={`${title} — photo ${index + 1} sur ${count}`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                preload={index === 0}
                className="object-cover"
              />
            </li>
          ))}
        </ul>

        {hasSeveral ? (
          <>
            <Button
              variant="outline"
              size="icon"
              aria-label="Photo précédente"
              disabled={selected === 0}
              onClick={() => goTo(selected - 1)}
              className="absolute top-1/2 left-3 -translate-y-1/2"
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Photo suivante"
              disabled={selected === count - 1}
              onClick={() => goTo(selected + 1)}
              className="absolute top-1/2 right-3 -translate-y-1/2"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <span
              aria-hidden="true"
              className="absolute right-3 bottom-3 border-2 border-ink bg-paper px-2 py-0.5 text-xs font-bold"
            >
              {selected + 1} / {count}
            </span>
            <span aria-live="polite" className="sr-only">
              Photo {selected + 1} sur {count}
            </span>
          </>
        ) : null}
      </div>

      {hasSeveral ? (
        <ul className="grid grid-cols-5 gap-3 sm:grid-cols-6" aria-label="Miniatures">
          {photoUrls.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => goTo(index)}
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
    </section>
  );
}
