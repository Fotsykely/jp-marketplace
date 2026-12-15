import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EditListingForm } from "@/app/_components/listing/listing-form";
import { SectionHeading } from "@/components/item/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { canEditItem, isSeller } from "@/domain/items/item-rules";
import { selectableShops } from "@/domain/shops/shop-rules";
import { getCategoryCatalog } from "@/infrastructure/container/catalog";
import { listItemPhotos } from "@/infrastructure/container/listings";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { loadItemOrNotFound } from "../load-item";
import { PhotoManager } from "./_components/photo-manager";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Modifier l'annonce",
  robots: { index: false, follow: false },
};

export default function EditItemPage({ params }: Props) {
  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
        <EditItemContent params={params} />
      </Suspense>
    </div>
  );
}

async function EditItemContent({ params }: Props) {
  const { id } = await params;
  const { token, user } = await requireSession(`/articles/${id}/modifier`);
  const item = await loadItemOrNotFound(id);

  // Pas son annonce : retour à la fiche publique (sans révéler quoi que ce soit de plus).
  if (!isSeller(item, user.id)) redirect(`/articles/${id}`);

  if (!canEditItem(item, user.id)) {
    return (
      <>
        <SectionHeading as="h1" title="Modifier l'annonce" />
        <div className="flex flex-col items-start gap-4 border-2 border-ink bg-muted p-6">
          <p className="text-base font-bold">
            Cette annonce n&apos;est plus modifiable : elle est réservée ou vendue.
          </p>
          <Button asChild variant="outline">
            <Link href={`/articles/${id}`}>Retour à l&apos;annonce</Link>
          </Button>
        </div>
      </>
    );
  }

  const [{ tree }, photos, mine] = await Promise.all([
    getCategoryCatalog(),
    listItemPhotos.execute(id),
    listMyShops.execute({ token }),
  ]);
  // L'article ne porte que le slug de sa boutique : on la retrouve parmi les miennes pour la présélectionner.
  const currentShopId = mine.shops.find((shop) => shop.slug === item.shop.slug)?.id;
  const shops = selectableShops(mine.shops, currentShopId);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <SectionHeading as="h1" title="Modifier l'annonce" />
        <div className="border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
          <EditListingForm categories={tree} item={item} shops={shops} currentShopId={currentShopId} />
        </div>
      </div>
      <PhotoManager itemId={id} photos={photos} />
      <Button asChild variant="ghost" className="self-start">
        <Link href={`/articles/${id}`}>← Retour à l&apos;annonce</Link>
      </Button>
    </div>
  );
}
