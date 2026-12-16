import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { OfferStatusBadge } from "@/components/item/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizePage, totalPages } from "@/domain/shared/pagination";
import { listMyOffers } from "@/infrastructure/container/trading";
import { requireSession } from "@/lib/current-user";
import { formatDate, formatPrice } from "@/lib/format";
import { AccountPage } from "../account-page";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 20;
const BASE = "/compte/offres";

export const metadata: Metadata = { title: "Mes offres", robots: { index: false, follow: false } };

export default function MyOffersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Mes offres">
      <Suspense fallback={<OffersSkeleton />}>
        <MyOffers searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function MyOffers({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).page;
  const page = normalizePage(Number(Array.isArray(raw) ? raw[0] : raw));
  const { token } = await requireSession(BASE);

  const result = await listMyOffers.execute({ page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(`${BASE}?page=${pages}`);

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Aucune offre envoyée"
        description="Sur une annonce, propose ton prix : le vendeur accepte ou refuse."
        action={
          <Button asChild>
            <Link href="/catalogue">Parcourir le catalogue</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((offer) => {
          return (
            <li key={offer.id}>
              <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-1">
                  <Link
                    href={`/articles/${offer.itemId}`}
                    className="truncate text-lg font-bold underline-offset-4 hover:underline"
                  >
                    {offer.itemTitle}
                  </Link>
                  <p className="text-base">
                    Ton offre : <strong>{formatPrice(offer.amount)}</strong>{" "}
                    <span className="text-muted-fg">(prix demandé {formatPrice(offer.itemPrice)})</span>
                  </p>
                  <p className="text-sm text-muted-fg">Envoyée le {formatDate(offer.createdAt)}</p>
                </div>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <OfferStatusBadge status={offer.status} />
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => `${BASE}?page=${target}`} />
    </div>
  );
}

function OffersSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-28 w-full" />
      ))}
    </div>
  );
}
