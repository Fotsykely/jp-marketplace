import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HeaderSession } from "./header-session";
import { Logo } from "./logo";
import { SearchForm } from "./search-form";

/**
 * Coquille statique du header (logo, recherche, liens publics) : prérendue et servie instantanément.
 * La partie dépendante du cookie de session est isolée dans un <Suspense>.
 */
export function SiteHeader() {
  return (
    <header data-surface="ink" className="sticky top-0 z-40 border-b-2 border-ink bg-ink text-paper">
      <div className="page-container flex h-16 items-center gap-3 md:gap-4">
        <Logo inverted />
        <div className="hidden flex-1 md:block lg:max-w-xl">
          <SearchForm id="recherche-bureau" />
        </div>
        <nav aria-label="Navigation principale" className="ml-auto flex items-center gap-2">
          <Link
            href="/catalogue"
            className="hidden h-11 items-center px-3 text-sm font-bold uppercase tracking-wide hover:text-brand lg:inline-flex"
          >
            Catalogue
          </Link>
          <Button asChild size="sm" className="h-11 sm:px-5">
            <Link href="/vendre">Vendre</Link>
          </Button>
          <Suspense fallback={<Skeleton className="h-11 w-11 border-paper/20 bg-paper/10" />}>
            <HeaderSession />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
