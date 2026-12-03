import { ItemGridSkeleton } from "@/components/item/item-grid";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerLoading() {
  return (
    <div className="page-container flex flex-col gap-8 py-8 md:py-12" aria-hidden="true">
      <Skeleton className="h-36 w-full" />
      <ItemGridSkeleton count={4} />
    </div>
  );
}
