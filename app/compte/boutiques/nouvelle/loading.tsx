import { Skeleton } from "@/components/ui/skeleton";

export default function NewShopLoading() {
  return (
    <div className="page-container max-w-3xl py-8 md:py-12" aria-hidden="true">
      <Skeleton className="mb-6 h-12 w-72" />
      <Skeleton className="h-[34rem] w-full" />
    </div>
  );
}
