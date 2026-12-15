import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SectionHeading } from "@/components/item/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { canCreateShop } from "@/domain/shops/shop-rules";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { CreateShopForm } from "./_components/create-shop-form";

export const metadata: Metadata = { title: "Nouvelle boutique", robots: { index: false, follow: false } };

export default function NewShopPage() {
  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <SectionHeading as="h1" title="Nouvelle boutique" />
      <Suspense fallback={<Skeleton className="h-[34rem] w-full" />}>
        <NewShop />
      </Suspense>
    </div>
  );
}

async function NewShop() {
  const { token, user } = await requireSession("/compte/boutiques/nouvelle");
  const mine = await listMyShops.execute({ token });

  if (!canCreateShop(mine)) {
    return (
      <EmptyState
        title="Limite atteinte"
        description={`Un compte peut avoir ${mine.limit} boutiques. Mets-en une en pause ou supprime-la pour en créer une autre.`}
        action={
          <Button asChild>
            <Link href="/compte/boutiques">Mes boutiques</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
      <CreateShopForm userName={user.userName} userCity={user.city} />
    </div>
  );
}
