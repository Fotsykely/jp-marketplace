import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ItemGrid, ItemGridSkeleton } from "@/components/item/item-grid";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { normalizePage, totalPages } from "@/domain/shared/pagination";
import { listMyFavorites } from "@/infrastructure/container/trading";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 24;
const BASE = "/compte/favoris";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false, follow: false } };

export default function FavoritesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Mes favoris">
      <Suspense fallback={<ItemGridSkeleton count={4} />}>
        <Favorites searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Favorites({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).page;
  const page = normalizePage(Number(Array.isArray(raw) ? raw[0] : raw));
  const { token } = await requireSession(BASE);

  const result = await listMyFavorites.execute({ page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(`${BASE}?page=${pages}`);

  return (
    <div className="flex flex-col gap-6">
      {result.items.length === 0 ? (
        <EmptyState
          title="Pas encore de favori"
          description="Touche le cœur sur une annonce pour la retrouver ici."
          action={
            <Button asChild>
              <Link href="/catalogue">Parcourir le catalogue</Link>
            </Button>
          }
        />
      ) : (
        <ItemGrid items={result.items} />
      )}
      <Pagination page={page} totalPages={pages} hrefFor={(target) => `${BASE}?page=${target}`} />
    </div>
  );
}
