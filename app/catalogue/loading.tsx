import { ItemGridSkeleton } from "@/components/item/item-grid";
import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueLoading() {
  return (
    <div className="page-container py-8 md:py-12">
      <Skeleton className="mb-6 h-12 w-56" />
      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <Skeleton className="hidden h-[32rem] lg:block" />
        <ItemGridSkeleton count={8} />
      </div>
    </div>
  );
}
