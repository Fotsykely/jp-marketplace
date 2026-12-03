import { ItemGridSkeleton } from "@/components/item/item-grid";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountLoading() {
  return (
    <div className="page-container py-8 md:py-12" aria-hidden="true">
      <Skeleton className="mb-6 h-12 w-64" />
      <ItemGridSkeleton count={4} />
    </div>
  );
}
