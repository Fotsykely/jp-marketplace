import type { ItemSummary } from "@/domain/items/item";
import { Skeleton } from "@/components/ui/skeleton";
import { ItemCard } from "./item-card";

const gridClass = "grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4";

export function ItemGrid({
  items,
  alwaysShowStatus,
}: {
  items: readonly ItemSummary[];
  /** Voir `ItemCard` : le libellé de statut figure aussi sur les articles disponibles. */
  alwaysShowStatus?: boolean;
}) {
  return (
    <ul className={gridClass}>
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} alwaysShowStatus={alwaysShowStatus} />
        </li>
      ))}
    </ul>
  );
}

export function ItemGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={gridClass} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="aspect-[4/5] w-full" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}
