import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ItemGrid, ItemGridSkeleton } from "@/components/item/item-grid";
import { SectionHeading } from "@/components/item/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { findCategoryBySlug } from "@/domain/categories/category";
import { totalPages } from "@/domain/shared/pagination";
import { getCategoryCatalog, searchItems } from "@/infrastructure/container/catalog";
import { ActiveFilters } from "./_components/active-filters";
import { CatalogueFilters } from "./_components/catalogue-filters";
import { FiltersSheet } from "./_components/filters-sheet";
import {
  catalogueHref,
  countActiveFilters,
  parseCatalogueQuery,
  type RawSearchParams,
} from "./search-params";

const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: "Catalogue",
  description: "Parcours toutes les annonces de seconde main : filtre par catégorie, prix, état et marque.",
};

export default function CataloguePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <div className="page-container py-8 md:py-12">
      <SectionHeading as="h1" title="Catalogue" />
      <Suspense fallback={<CatalogueSkeleton />}>
        <CatalogueContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CatalogueContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const query = parseCatalogueQuery(await searchParams);
  const { flat, tree } = await getCategoryCatalog();
  const category = query.categorie ? findCategoryBySlug(flat, query.categorie) : undefined;

  const result = await searchItems.execute({
    q: query.q,
    categoryId: category?.id,
    minPrice: query.prixMin,
    maxPrice: query.prixMax,
    condition: query.etat,
    sort: query.tri,
    page: query.page,
    pageSize: PAGE_SIZE,
  });

  const pages = totalPages(result);
  if (result.totalCount > 0 && query.page > pages) redirect(catalogueHref(query, { page: pages }));

  const activeCount = countActiveFilters(query);
  const hrefFor = (page: number) => catalogueHref(query, { page });

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <aside aria-label="Filtres" className="hidden lg:block">
        <div className="sticky top-24 border-2 border-ink bg-paper p-5 shadow-brutal">
          <CatalogueFilters query={query} tree={tree} idPrefix="bureau" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-lg font-bold">
            {result.totalCount} {result.totalCount > 1 ? "articles" : "article"}
          </p>
          <FiltersSheet activeCount={activeCount}>
            <CatalogueFilters query={query} tree={tree} idPrefix="mobile" />
          </FiltersSheet>
        </div>

        <ActiveFilters query={query} category={category} />

        {result.items.length === 0 ? (
          <EmptyState
            title="Aucun résultat"
            description="Essaie d'élargir ta recherche ou de retirer un filtre."
            action={
              <Button asChild variant="outline">
                <Link href="/catalogue">Réinitialiser les filtres</Link>
              </Button>
            }
          />
        ) : (
          <ItemGrid items={result.items} />
        )}

        <Pagination page={query.page} totalPages={pages} hrefFor={hrefFor} />
      </div>
    </div>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <Skeleton className="hidden h-[32rem] lg:block" />
      <ItemGridSkeleton count={8} />
    </div>
  );
}
