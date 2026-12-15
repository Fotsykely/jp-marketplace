import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ShopCard } from "@/components/shop/shop-card";
import { Skeleton } from "@/components/ui/skeleton";
import { canCreateShop } from "@/domain/shops/shop-rules";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";

export const metadata: Metadata = { title: "Mes boutiques", robots: { index: false, follow: false } };

export default function MyShopsPage() {
  return (
    <AccountPage title="Mes boutiques">
      <Suspense fallback={<MyShopsSkeleton />}>
        <MyShops />
      </Suspense>
    </AccountPage>
  );
}

async function MyShops() {
  const { token } = await requireSession("/compte/boutiques");
  const mine = await listMyShops.execute({ token });
  const canCreate = canCreateShop(mine);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-bold">
          {mine.used} / {mine.limit} boutiques
        </p>
        {canCreate ? (
          <Button asChild>
            <Link href="/compte/boutiques/nouvelle">Nouvelle boutique</Link>
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-fg">
              Limite de {mine.limit} boutiques atteinte : mets-en une en pause ou supprime-la pour en créer une autre.
            </p>
            <Button disabled>Nouvelle boutique</Button>
          </div>
        )}
      </div>

      {mine.shops.length === 0 ? (
        <EmptyState
          title="Aucune boutique"
          description="Une boutique regroupe tes articles sous un nom et une adresse à partager."
          action={
            <Button asChild>
              <Link href="/compte/boutiques/nouvelle">Créer ma boutique</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {mine.shops.map((shop) => (
            <li key={shop.id}>
              <ShopCard shop={shop} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MyShopsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-6" aria-hidden="true">
      <Skeleton className="h-44 w-full" />
      <Skeleton className="h-44 w-full" />
    </div>
  );
}
