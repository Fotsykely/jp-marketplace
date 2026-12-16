import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { CreateListingForm } from "@/app/_components/listing/listing-form";
import { SectionHeading } from "@/components/item/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { selectableShops } from "@/domain/shops/shop-rules";
import { getCategoryCatalog } from "@/infrastructure/container/catalog";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = {
  title: "Vendre un article",
  robots: { index: false, follow: false },
};

export default function SellPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <SectionHeading as="h1" title="Vendre un article" />
      <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
        <SellForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SellForm({ searchParams }: { searchParams: SearchParams }) {
  const { token, user } = await requireSession("/vendre");

  // L'API refuse de publier sans adresse confirmée : on le dit avant que la personne ne remplisse tout le formulaire.
  if (!user.emailConfirmed) {
    return (
      <EmptyState
        title="Confirme ton adresse e-mail pour publier"
        description="Tu as reçu un lien de confirmation à l'inscription. Tu peux en demander un nouveau, puis revenir ici."
        action={
          <Button asChild>
            <Link href="/compte/securite?next=%2Fvendre">Confirmer mon adresse</Link>
          </Button>
        }
      />
    );
  }

  const [mine, { tree }] = await Promise.all([listMyShops.execute({ token }), getCategoryCatalog()]);

  // Chaque article appartient à une boutique : sans boutique, on commence par en créer une, puis on revient ici.
  if (mine.shops.length === 0) redirect("/compte/boutiques/nouvelle?pour=vendre");

  const shops = selectableShops(mine.shops);
  if (shops.length === 0) {
    return (
      <EmptyState
        title="Toutes tes boutiques sont en pause"
        description="Reprends une boutique pour y publier un article."
        action={
          <Button asChild>
            <Link href="/compte/boutiques">Mes boutiques</Link>
          </Button>
        }
      />
    );
  }

  // `?boutique=` vient de la page « Gérer une boutique » ; une valeur qui n'est pas l'une de mes boutiques actives est ignorée.
  const requested = (await searchParams).boutique;
  const requestedId = Array.isArray(requested) ? requested[0] : requested;
  const defaultShopId = shops.find((shop) => shop.id === requestedId)?.id ?? (shops.length === 1 ? shops[0]?.id : undefined);

  return (
    <div className="border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
      <CreateListingForm categories={tree} shops={shops} defaultShopId={defaultShopId} />
    </div>
  );
}
