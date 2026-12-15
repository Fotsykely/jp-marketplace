import { Skeleton } from "@/components/ui/skeleton";

export default function MyShopsLoading() {
  return (
    <div className="page-container py-8 md:py-12" aria-hidden="true">
      <Skeleton className="mb-6 h-12 w-64" />
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    </div>
  );
}
