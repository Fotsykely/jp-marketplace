import type { Shop } from "@/domain/shops/shop";
import { ShopImageField } from "./shop-image-field";

export function ShopImagesSection({ shop }: { shop: Shop }) {
  return (
    <section aria-labelledby="titre-images" className="flex flex-col gap-6 border-2 border-ink bg-paper p-5 md:p-6">
      <h2 id="titre-images" className="text-2xl font-bold uppercase tracking-tight">
        Logo et bannière
      </h2>
      <ShopImageField shopId={shop.id} kind="logo" imageUrl={shop.logoUrl} shopName={shop.name} />
      <ShopImageField shopId={shop.id} kind="banner" imageUrl={shop.bannerUrl} shopName={shop.name} />
    </section>
  );
}
