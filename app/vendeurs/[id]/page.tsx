import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, MapPin, Tag } from "lucide-react";

import { isUuid } from "@/app/_actions/ids";
import { ItemGrid, ItemGridSkeleton } from "@/components/item/item-grid";
import { ShopAvatar } from "@/components/shop/shop-avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { NotFoundError } from "@/domain/shared/errors";
import { normalizePage, totalPages } from "@/domain/shared/pagination";
import { shopPath } from "@/domain/shops/shop-rules";
import { getSellerProfile, searchItems } from "@/infrastructure/container/catalog";
import { formatMonthYear } from "@/lib/format";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZE = 24;

export const metadata: Metadata = { title: "Profil vendeur" };

export default function SellerPage({ params, searchParams }: Props) {
  return (
    <div className="page-container py-8 md:py-12">
      <Suspense fallback={<SellerSkeleton />}>
        <SellerContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SellerContent({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const rawPage = (await searchParams).page;
  const page = normalizePage(Number(Array.isArray(rawPage) ? rawPage[0] : rawPage));

  let profile;
  try {
    profile = await getSellerProfile.execute(id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  // Les articles vivent dans les boutiques : une seule boutique, c'est sa vitrine qui fait office de profil.
  // (Redirection temporaire : le vendeur peut ouvrir une deuxième boutique, et cette page changerait alors de rôle.)
  const [onlyShop, ...otherShops] = profile.shops;
  if (onlyShop && otherShops.length === 0) redirect(shopPath(onlyShop.slug));

  const hasSeveralShops = profile.shops.length > 1;
  const items = hasSeveralShops ? null : await searchItems.execute({ sellerId: id, page, pageSize: PAGE_SIZE });
  const pages = items ? totalPages(items) : 1;
  if (items && items.totalCount > 0 && page > pages) redirect(`/vendeurs/${id}?page=${pages}`);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center gap-5 border-2 border-ink bg-brand p-6 shadow-brutal">
        <span
          aria-hidden="true"
          className="inline-flex size-20 shrink-0 items-center justify-center border-2 border-ink bg-paper text-4xl font-bold"
        >
          {profile.userName.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="truncate text-3xl font-bold uppercase tracking-tight md:text-4xl">{profile.userName}</h1>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base font-medium">
            {profile.city ? (
              <li className="flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4" /> {profile.city}
              </li>
            ) : null}
            <li className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="size-4" /> Membre depuis {formatMonthYear(profile.memberSince)}
            </li>
            <li className="flex items-center gap-1.5">
              <Tag aria-hidden="true" className="size-4" /> {profile.availableItemsCount}{" "}
              {profile.availableItemsCount > 1 ? "annonces disponibles" : "annonce disponible"}
            </li>
          </ul>
        </div>
      </header>

      {items ? (
        <section aria-labelledby="titre-annonces-vendeur" className="flex flex-col gap-6">
          <h2 id="titre-annonces-vendeur" className="border-b-2 border-ink pb-3 text-2xl font-bold uppercase tracking-tight">
            Annonces de {profile.userName}
          </h2>
          {items.items.length === 0 ? (
            <EmptyState title="Aucune annonce disponible" description="Ce vendeur n'a rien en vente pour le moment." />
          ) : (
            <ItemGrid items={items.items} />
          )}
          <Pagination page={page} totalPages={pages} hrefFor={(target) => `/vendeurs/${id}?page=${target}`} />
        </section>
      ) : (
        <section aria-labelledby="titre-boutiques-vendeur" className="flex flex-col gap-6">
          <h2 id="titre-boutiques-vendeur" className="border-b-2 border-ink pb-3 text-2xl font-bold uppercase tracking-tight">
            Boutiques de {profile.userName}
          </h2>
          <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
            {profile.shops.map((shop) => (
              <li key={shop.slug}>
                <Link href={shopPath(shop.slug)} className="press flex items-center gap-4 border-2 border-ink bg-paper p-4">
                  <ShopAvatar name={shop.name} logoUrl={shop.logoUrl} />
                  <span className="min-w-0 truncate text-xl font-bold">{shop.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SellerSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <Skeleton className="h-36 w-full" />
      <ItemGridSkeleton count={4} />
    </div>
  );
}
