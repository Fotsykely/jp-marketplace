import { ItemGridSkeleton } from "@/components/item/item-grid";
import { Skeleton } from "@/components/ui/skeleton";

/** Forme de la vitrine en attendant la boutique : bandeau, en-tête, grille. */
export function StorefrontSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <Skeleton className="h-72 w-full" />
      <ItemGridSkeleton count={4} />
    </div>
  );
}
