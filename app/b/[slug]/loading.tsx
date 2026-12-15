import { StorefrontSkeleton } from "./_components/storefront-skeleton";

export default function StorefrontLoading() {
  return (
    <div className="page-container py-8 md:py-12">
      <StorefrontSkeleton />
    </div>
  );
}
