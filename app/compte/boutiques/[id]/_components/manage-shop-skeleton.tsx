import { Skeleton } from "@/components/ui/skeleton";

/** Forme de la page « Gérer une boutique » en attendant la boutique : titre, onglets, formulaire. */
export function ManageShopSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-[34rem] w-full" />
    </div>
  );
}
