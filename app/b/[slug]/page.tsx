import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, MapPin, Phone, Tag } from "lucide-react";

import { SearchForm } from "@/app/_components/search-form";
import { ItemGrid } from "@/components/item/item-grid";
import { ShopAvatar } from "@/components/shop/shop-avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { NotFoundError } from "@/domain/shared/errors";
import { totalPages } from "@/domain/shared/pagination";
import type { PublicShop } from "@/domain/shops/shop";
import { shopPath, validateSlug } from "@/domain/shops/shop-rules";
import { searchItems } from "@/infrastructure/container/catalog";
import { getPublicShop, getShopForMetadata } from "@/infrastructure/container/shops";
import { formatMonthYear } from "@/lib/format";
import type { RawSearchParams } from "@/app/catalogue/search-params";
import { AddItemButton } from "./_components/add-item-button";
import { EditShopButton } from "./_components/edit-shop-button";
import { ShareButton } from "./_components/share-button";
import { StorefrontSkeleton } from "./_components/storefront-skeleton";
import { parseStorefrontQuery, storefrontHref } from "./search-params";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

const PAGE_SIZE = 24;
const DESCRIPTION_PREVIEW_LENGTH = 160;
const NOT_FOUND_METADATA: Metadata = { title: "Boutique introuvable", robots: { index: false } };

/** Un slug mal formé ou réservé ne peut pas être celui d'une boutique : inutile d'interroger l'API. */
function isPlausibleSlug(slug: string): boolean {
  return validateSlug(slug) === null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isPlausibleSlug(slug)) return NOT_FOUND_METADATA;

  try {
    const shop = await getShopForMetadata(slug);
    if (!shop) return NOT_FOUND_METADATA;

    const description =
      shop.description?.slice(0, DESCRIPTION_PREVIEW_LENGTH) ?? `Découvre les articles de ${shop.name} sur JP Marketplace.`;
    const image = shop.bannerUrl ?? shop.logoUrl;
    return {
      title: shop.name,
      description,
      alternates: { canonical: shopPath(slug) },
      openGraph: { type: "website", title: shop.name, description, images: image ? [{ url: image }] : undefined },
    };
  } catch {
    return { title: "Boutique" };
  }
}

export default function StorefrontPage({ params, searchParams }: Props) {
  return (
    <div className="page-container py-8 md:py-12">
      <Suspense fallback={<StorefrontSkeleton />}>
        <Storefront params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Storefront({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = parseStorefrontQuery(await searchParams);
  if (!isPlausibleSlug(slug)) notFound();

  // Inconnue ou en pause : la même 404 (l'API ne les distingue pas).
  let shop: PublicShop;
  try {
    shop = await getPublicShop.execute(slug);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const result = await searchItems.execute({ shopId: shop.id, q: query.q, page: query.page, pageSize: PAGE_SIZE });
  const pages = totalPages(result);
  if (result.totalCount > 0 && query.page > pages) redirect(storefrontHref(slug, query, { page: pages }));

  return (
    <div className="flex flex-col gap-8">
      <StorefrontHeader shop={shop} />

      <section aria-labelledby="titre-articles-boutique" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
          <div className="flex flex-wrap items-center gap-4">
            <h2 id="titre-articles-boutique" className="text-2xl font-bold uppercase tracking-tight">
              Articles
            </h2>
            <Suspense fallback={null}>
              <AddItemButton shopId={shop.id} />
            </Suspense>
          </div>
          <SearchForm
            action={shopPath(slug)}
            id="recherche-boutique"
            label={`Rechercher dans ${shop.name}`}
            placeholder="Rechercher dans la boutique…"
            defaultValue={query.q}
            className="max-w-md"
          />
        </div>

        {query.q ? (
          <p role="status" className="text-base font-bold">
            {result.totalCount} {result.totalCount > 1 ? "résultats" : "résultat"} pour « {query.q} »
          </p>
        ) : null}

        {result.items.length === 0 ? (
          query.q ? (
            <EmptyState
              title="Aucun résultat"
              description="Essaie d'autres mots, ou retire ta recherche."
              action={
                <Button asChild variant="outline">
                  <Link href={shopPath(slug)}>Voir tous les articles</Link>
                </Button>
              }
            />
          ) : (
            <EmptyState title="Aucun article" description="Cette boutique n'a rien en vente pour le moment." />
          )
        ) : (
          <ItemGrid items={result.items} />
        )}

        <Pagination page={query.page} totalPages={pages} hrefFor={(target) => storefrontHref(slug, query, { page: target })} />
      </section>
    </div>
  );
}

function StorefrontHeader({ shop }: { shop: PublicShop }) {
  const count = shop.availableItemsCount;

  return (
    <header className="flex flex-col border-2 border-ink bg-paper shadow-brutal">
      {/* Le bandeau est décoratif : le nom de la boutique est dans le titre juste en dessous. */}
      <div className="relative aspect-[3/1] border-b-2 border-ink bg-brand md:aspect-[4/1]">
        {shop.bannerUrl ? (
          <Image
            src={shop.bannerUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-start gap-5 p-5 md:p-6">
        <ShopAvatar
          name={shop.name}
          logoUrl={shop.logoUrl}
          sizes="112px"
          className="-mt-16 size-24 bg-paper text-4xl shadow-brutal md:-mt-20 md:size-28"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h1 className="text-3xl font-bold tracking-tight break-words uppercase md:text-4xl">{shop.name}</h1>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base font-medium">
            {shop.city ? (
              <li className="flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4" /> {shop.city}
              </li>
            ) : null}
            <li className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="size-4" /> Membre depuis {formatMonthYear(shop.createdAt)}
            </li>
            <li className="flex items-center gap-1.5">
              <Tag aria-hidden="true" className="size-4" />{" "}
              {count === 0 ? "Aucun article disponible" : count === 1 ? "1 article disponible" : `${count} articles disponibles`}
            </li>
            {shop.contactPhone ? (
              <li className="flex items-center gap-1.5">
                <Phone aria-hidden="true" className="size-4" />{" "}
                <a href={`tel:${shop.contactPhone.replace(/[^+\d]/g, "")}`} className="underline underline-offset-4">
                  {shop.contactPhone}
                </a>
              </li>
            ) : null}
          </ul>
          {shop.description ? <p className="max-w-3xl text-base break-words whitespace-pre-line">{shop.description}</p> : null}
        </div>
        <div className="flex w-full flex-wrap gap-3 md:w-auto">
          <Suspense fallback={null}>
            <EditShopButton shopId={shop.id} />
          </Suspense>
          <ShareButton title={shop.name} path={shopPath(shop.slug)} />
        </div>
      </div>
    </header>
  );
}
