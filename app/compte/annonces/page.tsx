import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Info } from "lucide-react";

import { ItemGrid, ItemGridSkeleton } from "@/components/item/item-grid";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { normalizePage, totalPages } from "@/domain/shared/pagination";
import { searchItems } from "@/infrastructure/container/catalog";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 24;
const BASE = "/compte/annonces";

export const metadata: Metadata = { title: "Mes annonces", robots: { index: false, follow: false } };

export default function MyListingsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage
      title="Mes annonces"
      action={
        <Button asChild>
          <Link href="/vendre">Nouvelle annonce</Link>
        </Button>
      }
    >
      <Suspense fallback={<ItemGridSkeleton count={4} />}>
        <MyListings searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function MyListings({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).page;
  const page = normalizePage(Number(Array.isArray(raw) ? raw[0] : raw));
  const { user } = await requireSession(BASE);

  const result = await searchItems.execute({ sellerId: user.id, page, pageSize: PAGE_SIZE });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(`${BASE}?page=${pages}`);

  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
        <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>
          Seules tes annonces <strong>disponibles</strong> sont listées ici. Une annonce réservée ou vendue
          n&apos;apparaît plus : retrouve-la via tes notifications d&apos;offre ou son lien direct. Ouvre une
          annonce pour voir et traiter ses offres.
        </span>
      </p>

      {result.items.length === 0 ? (
        <EmptyState
          title="Aucune annonce disponible"
          description="Publie ton premier article en quelques minutes."
          action={
            <Button asChild>
              <Link href="/vendre">Vendre un article</Link>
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
