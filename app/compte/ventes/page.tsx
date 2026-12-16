import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkTabs } from "@/components/ui/link-tabs";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { totalPages } from "@/domain/shared/pagination";
import { listReceivedOffers } from "@/infrastructure/container/trading";
import { listReservations } from "@/infrastructure/container/reservations";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";
import { OfferCard } from "../_components/offer-card";
import { ReservationCard } from "../_components/reservation-card";
import { loadContacts } from "../_lib/load-contacts";
import { readPage, readTab, type SearchParams } from "../_lib/search-params";

const PAGE_SIZE = 20;
const BASE = "/compte/ventes";

const TABS = [
  { id: "offres", label: "Offres en cours" },
  { id: "reservations", label: "Réservations en cours" },
  { id: "vendus", label: "Vendus" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const tabHref = (tab: TabId, page = 1) => {
  const params = new URLSearchParams();
  if (tab !== TABS[0].id) params.set("onglet", tab);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${BASE}?${query}` : BASE;
};

export const metadata: Metadata = { title: "Mes ventes", robots: { index: false, follow: false } };

export default function MySalesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Mes ventes">
      <Suspense fallback={<ListSkeleton />}>
        <Sales searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Sales({ searchParams }: { searchParams: SearchParams }) {
  const [tab, page] = await Promise.all([readTab(TABS, searchParams), readPage(searchParams)]);
  const next = tabHref(tab, page);
  const { token, user } = await requireSession(next);

  return (
    <>
      <LinkTabs
        label="Sections de mes ventes"
        active={tab}
        tabs={TABS.map(({ id, label }) => ({ id, label, href: tabHref(id) }))}
      />
      {tab === "offres" ? <PendingOffers page={page} token={token} userId={user.id} /> : null}
      {tab === "reservations" ? <ActiveReservations page={page} token={token} /> : null}
      {tab === "vendus" ? <SoldItems page={page} token={token} /> : null}
    </>
  );
}

async function PendingOffers({ page, token, userId }: { page: number; token: string; userId: string }) {
  // L'API met en tête celles qui attendent ma réponse ; les autres attendent l'acheteur.
  const result = await listReceivedOffers.execute({ status: "Pending", page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("offres", pages));

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Aucune offre en cours"
        description="Dès qu'un acheteur propose un prix, tu pourras l'accepter, répondre par un autre prix ou la refuser ici."
        action={
          <Button asChild>
            <Link href="/compte/annonces">Mes annonces</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((offer) => (
          <li key={offer.id}>
            <OfferCard offer={offer} viewer="seller" userId={userId} />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => tabHref("offres", target)} />
    </div>
  );
}

async function ActiveReservations({ page, token }: { page: number; token: string }) {
  const result = await listReservations.execute({ role: "Seller", status: "Reserved", page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("reservations", pages));

  const contacts = await loadContacts(result.items, token);
  const now = new Date();

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Aucune réservation en cours"
        description="Quand un acheteur réserve un de tes articles, tu le vois ici avec son numéro et le temps qu'il reste."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((reservation) => (
          <li key={reservation.itemId}>
            <ReservationCard
              reservation={reservation}
              role="Seller"
              contact={contacts.get(reservation.itemId)}
              now={now}
            />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => tabHref("reservations", target)} />
    </div>
  );
}

async function SoldItems({ page, token }: { page: number; token: string }) {
  const result = await listReservations.execute({ role: "Seller", status: "Sold", page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("vendus", pages));

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Rien de vendu pour l'instant"
        description="Tes ventes conclues, et les articles que tu as marqués « vendu ailleurs », apparaîtront ici."
      />
    );
  }

  const now = new Date();
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((reservation) => (
          <li key={reservation.itemId}>
            <ReservationCard reservation={reservation} role="Seller" contact={null} now={now} />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => tabHref("vendus", target)} />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-11 w-full" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-32 w-full" />
      ))}
    </div>
  );
}
