import { ManageShopSkeleton } from "./_components/manage-shop-skeleton";

export default function ManageShopLoading() {
  return (
    <div className="page-container py-8 md:py-12">
      <ManageShopSkeleton />
    </div>
  );
}
