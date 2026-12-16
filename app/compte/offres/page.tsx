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
import { listReservations } from "@/infrastructure/container/reservations";
import { listMyOffers } from "@/infrastructure/container/trading";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";
import { OfferCard } from "../_components/offer-card";
import { ReservationCard } from "../_components/reservation-card";
import { loadContacts } from "../_lib/load-contacts";
import { readPage, readTab, type SearchParams } from "../_lib/search-params";

const PAGE_SIZE = 20;
const BASE = "/compte/offres";

const TABS = [
  { id: "offres", label: "Mes offres" },
  { id: "reservations", label: "Mes réservations" },
  { id: "achats", label: "Achetés" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const tabHref = (tab: TabId, page = 1) => {
  const params = new URLSearchParams();
  if (tab !== TABS[0].id) params.set("onglet", tab);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${BASE}?${query}` : BASE;
};

export const metadata: Metadata = { title: "Mes achats", robots: { index: false, follow: false } };

export default function MyPurchasesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Mes achats">
      <Suspense fallback={<ListSkeleton />}>
        <Purchases searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Purchases({ searchParams }: { searchParams: SearchParams }) {
  const [tab, page] = await Promise.all([readTab(TABS, searchParams), readPage(searchParams)]);
  const { token, user } = await requireSession(tabHref(tab, page));

  return (
    <>
      <LinkTabs
        label="Sections de mes achats"
        active={tab}
        tabs={TABS.map(({ id, label }) => ({ id, label, href: tabHref(id) }))}
      />
      {tab === "offres" ? <MyOffers page={page} token={token} userId={user.id} /> : null}
      {tab === "reservations" ? <MyReservations page={page} token={token} /> : null}
      {tab === "achats" ? <MyPurchases page={page} token={token} /> : null}
    </>
  );
}

async function MyOffers({ page, token, userId }: { page: number; token: string; userId: string }) {
  // L'API met en tête les contre-offres qui attendent ma réponse.
  const result = await listMyOffers.execute({ page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("offres", pages));

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Aucune offre envoyée"
        description="Sur une annonce, réserve au prix affiché ou propose ton prix : le vendeur accepte, refuse ou répond par un autre prix."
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
        {result.items.map((offer) => (
          <li key={offer.id}>
            <OfferCard offer={offer} viewer="buyer" userId={userId} />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => tabHref("offres", target)} />
    </div>
  );
}

async function MyReservations({ page, token }: { page: number; token: string }) {
  const result = await listReservations.execute({ role: "Buyer", status: "Reserved", page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("reservations", pages));

  if (result.items.length === 0) {
    return (
      <EmptyState
        title="Aucune réservation en cours"
        description="Réserve un article au prix affiché : il est bloqué 48 h pour toi, et tu paies à la remise."
        action={
          <Button asChild>
            <Link href="/catalogue">Parcourir le catalogue</Link>
          </Button>
        }
      />
    );
  }

  const contacts = await loadContacts(result.items, token);
  const now = new Date();
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((reservation) => (
          <li key={reservation.itemId}>
            <ReservationCard
              reservation={reservation}
              role="Buyer"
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

async function MyPurchases({ page, token }: { page: number; token: string }) {
  const result = await listReservations.execute({ role: "Buyer", status: "Sold", page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(tabHref("achats", pages));

  if (result.items.length === 0) {
    return <EmptyState title="Aucun achat pour l'instant" description="Les articles que tu as récupérés apparaîtront ici." />;
  }

  const now = new Date();
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {result.items.map((reservation) => (
          <li key={reservation.itemId}>
            <ReservationCard reservation={reservation} role="Buyer" contact={null} now={now} />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={pages} hrefFor={(target) => tabHref("achats", target)} />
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
