import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MapPin } from "lucide-react";

import { ItemGallery } from "@/components/item/item-gallery";
import { ItemStatusBadge } from "@/components/item/status-badge";
import { ShopAvatar } from "@/components/shop/shop-avatar";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItemDetail } from "@/domain/items/item";
import { shopPath } from "@/domain/shops/shop-rules";
import { getItemForMetadata } from "@/infrastructure/container/catalog";
import { formatDate, formatPrice } from "@/lib/format";
import { CONDITION_LABELS } from "@/lib/labels";
import { isUuid } from "@/app/_actions/ids";
import { ItemActions } from "./_components/item-actions";
import { loadItemOrNotFound } from "./load-item";

type Props = { params: Promise<{ id: string }> };

const DESCRIPTION_PREVIEW_LENGTH = 160;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Article introuvable", robots: { index: false } };

  try {
    const item = await getItemForMetadata(id);
    const description = item.description.slice(0, DESCRIPTION_PREVIEW_LENGTH);
    return {
      title: item.title,
      description,
      alternates: { canonical: `/articles/${id}` },
      openGraph: {
        type: "website",
        title: item.title,
        description,
        images: item.photoUrls[0] ? [{ url: item.photoUrls[0] }] : undefined,
      },
    };
  } catch {
    return { title: "Article" };
  }
}

export default function ItemPage({ params }: Props) {
  return (
    <Suspense fallback={<ItemPageSkeleton />}>
      <ItemPageContent params={params} />
    </Suspense>
  );
}

async function ItemPageContent({ params }: Props) {
  const { id } = await params;
  const item = await loadItemOrNotFound(id);

  return (
    <div className="page-container py-8 md:py-12">
      <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-muted-fg">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/catalogue" className="underline underline-offset-4 hover:text-ink">
              Catalogue
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link
              href={`/catalogue?categorie=${item.category.slug}`}
              className="underline underline-offset-4 hover:text-ink"
            >
              {item.category.name}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        {/*
          `self-start` + `min-w-0` : le cadre « sans photo » a un ratio 4/5. Étiré à la hauteur de la colonne voisine, ce ratio
          lui impose une largeur minimale qui écrase cette colonne (texte sur 200 px, colonne qui déborde sous le pied de page).
        */}
        <div className="min-w-0 self-start">
          <ItemGallery photoUrls={item.photoUrls} title={item.title} />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-col gap-3">
            <ItemStatusBadge status={item.status} className="w-fit" />
            <h1 className="text-3xl font-bold tracking-tight break-words md:text-4xl">{item.title}</h1>
            <p className="text-4xl font-bold">{formatPrice(item.price)}</p>
          </header>

          <ItemFacts item={item} />

          <section aria-labelledby="titre-description" className="flex flex-col gap-2">
            <h2 id="titre-description" className="text-sm font-bold uppercase tracking-wide">
              Description
            </h2>
            <p className="text-base whitespace-pre-line break-words">{item.description}</p>
          </section>

          <ShopCard shop={item.shop} city={item.seller.city} />

          <Suspense fallback={<Skeleton className="h-48" />}>
            <ItemActions item={item} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

function ItemFacts({ item }: { item: ItemDetail }) {
  const facts: Array<[string, string]> = [
    ["État", CONDITION_LABELS[item.condition]],
    ["Catégorie", item.category.name],
    ...(item.brand ? ([["Marque", item.brand]] as Array<[string, string]>) : []),
    ...(item.size ? ([["Taille", item.size]] as Array<[string, string]>) : []),
    ["Publié le", formatDate(item.createdAt)],
  ];

  return (
    <dl className="grid grid-cols-[auto_1fr] border-2 border-ink">
      {facts.map(([label, value], index) => (
        <div key={label} className="col-span-2 grid grid-cols-subgrid">
          <dt className={`bg-muted px-3 py-2 text-sm font-bold uppercase tracking-wide ${index > 0 ? "border-t-2 border-ink" : ""}`}>
            {label}
          </dt>
          <dd className={`px-3 py-2 ${index > 0 ? "border-t-2 border-ink" : ""}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** La boutique est l'identité publique du vendeur : la carte mène à sa vitrine, pas au profil du compte. */
function ShopCard({ shop, city }: { shop: ItemDetail["shop"]; city: string | null }) {
  return (
    <Card className="p-0">
      <Link
        href={shopPath(shop.slug)}
        className="flex items-center gap-4 p-4 hover:bg-brand-soft"
        aria-label={`Voir la boutique ${shop.name}`}
      >
        <ShopAvatar name={shop.name} logoUrl={shop.logoUrl} className="size-12" sizes="48px" />
        <span className="flex min-w-0 flex-col">
          <span className="text-sm text-muted-fg">Vendu par</span>
          <span className="truncate text-lg font-bold">{shop.name}</span>
          {city ? (
            <span className="flex items-center gap-1 text-sm text-muted-fg">
              <MapPin aria-hidden="true" className="size-4" /> {city}
            </span>
          ) : null}
        </span>
      </Link>
    </Card>
  );
}

function ItemPageSkeleton() {
  return (
    <div className="page-container py-8 md:py-12" aria-hidden="true">
      <Skeleton className="mb-6 h-5 w-48" />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}
