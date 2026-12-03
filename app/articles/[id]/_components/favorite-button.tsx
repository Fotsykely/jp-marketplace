"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { toggleFavoriteAction } from "@/app/_actions/trading";
import { Button } from "@/components/ui/button";

export function FavoriteButton({ itemId, initialFavorite }: { itemId: string; initialFavorite: boolean }) {
  const [favorite, setFavorite] = useOptimistic(initialFavorite, (_current, next: boolean) => next);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !favorite;
    startTransition(async () => {
      setFavorite(next);
      const result = await toggleFavoriteAction(itemId, next);
      if (!result.ok) toast.error(result.message);
    });
  }

  return (
    <Button
      variant="outline"
      onClick={toggle}
      aria-pressed={favorite}
      aria-busy={pending}
      className={favorite ? "bg-brand" : undefined}
    >
      <Heart aria-hidden="true" className={favorite ? "fill-ink" : undefined} />
      {favorite ? "Dans tes favoris" : "Ajouter aux favoris"}
    </Button>
  );
}
