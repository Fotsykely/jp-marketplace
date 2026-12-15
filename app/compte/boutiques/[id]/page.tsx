import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { isUuid } from "@/app/_actions/ids";
import { ItemGridSkeleton } from "@/components/item/item-grid";
import { SectionHeading } from "@/components/item/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { shopPath } from "@/domain/shops/shop-rules";
import { requireSession } from "@/lib/current-user";
import { SHOP_STATUS_LABELS } from "@/lib/labels";
import { EditShopForm } from "./_components/edit-shop-form";
import { ManageShopSkeleton } from "./_components/manage-shop-skeleton";
import { DeleteShopSection } from "./_components/delete-shop-section";
import { ShopImagesSection } from "./_components/shop-images-section";
import { ShopItems } from "./_components/shop-items";
import { ShopStatusSection } from "./_components/shop-status-section";
import { ShopTabNav } from "./_components/shop-tab-nav";
import { loadMyShopOrNotFound } from "./load-shop";
import { parseShopPage, parseShopTab } from "./shop-tabs";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Gérer ma boutique", robots: { index: false, follow: false } };

export default function ManageShopPage({ params, searchParams }: Props) {
  return (
    <div className="page-container py-8 md:py-12">
      <Suspense fallback={<ManageShopSkeleton />}>
        <ManageShop params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ManageShop({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const tab = parseShopTab(query.onglet);

  // Avant la session : l'adresse de retour après connexion ne doit contenir qu'un identifiant bien formé.
  if (!isUuid(id)) notFound();
  const { token } = await requireSession(`/compte/boutiques/${id}`);
  const shop = await loadMyShopOrNotFound(id, token);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/compte/boutiques" className="text-sm text-muted-fg underline underline-offset-4 hover:text-ink">
          ← Mes boutiques
        </Link>
        <div className="mt-2">
          <SectionHeading
            as="h1"
            title={shop.name}
            action={
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={shop.status === "Paused" ? "muted" : "brand"}>{SHOP_STATUS_LABELS[shop.status]}</Badge>
                {shop.status === "Active" ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href={shopPath(shop.slug)}>Voir la vitrine</Link>
                  </Button>
                ) : null}
              </div>
            }
          />
        </div>
      </div>

      <ShopTabNav shopId={shop.id} active={tab} />

      {tab === "infos" ? (
        <div className="max-w-3xl border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
          <EditShopForm shop={shop} />
        </div>
      ) : null}

      {tab === "articles" ? (
        // Son propre <Suspense> : l'en-tête et les onglets s'affichent sans attendre la liste.
        <Suspense fallback={<ItemGridSkeleton count={4} />}>
          <ShopItems shop={shop} page={parseShopPage(query.page)} token={token} />
        </Suspense>
      ) : null}

      {tab === "reglages" ? (
        <div className="flex max-w-3xl flex-col gap-8">
          <ShopStatusSection shop={shop} />
          <ShopImagesSection shop={shop} />
          <DeleteShopSection shop={shop} />
        </div>
      ) : null}
    </div>
  );
}
