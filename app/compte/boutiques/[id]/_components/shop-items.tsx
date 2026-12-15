import Link from "next/link";
import { redirect } from "next/navigation";
import { Info } from "lucide-react";

import { ItemGrid } from "@/components/item/item-grid";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { totalPages } from "@/domain/shared/pagination";
import type { Shop } from "@/domain/shops/shop";
import { listShopItems } from "@/infrastructure/container/shops";
import { shopTabHref } from "../shop-tabs";

const PAGE_SIZE = 24;

function describeCount(count: number): string {
  return count === 1 ? "1 article" : `${count} articles`;
}

/**
 * Onglet « Articles » : tous les articles de la boutique, quel que soit leur statut et même boutique en pause
 * (vue du propriétaire, contrairement au catalogue public qui n'affiche que les articles disponibles).
 */
export async function ShopItems({ shop, page, token }: { shop: Shop; page: number; token: string }) {
  const result = await listShopItems.execute({ shopId: shop.id, page, pageSize: PAGE_SIZE, token });
  const pages = totalPages(result);
  if (result.totalCount > 0 && page > pages) redirect(shopTabHref(shop.id, "articles", pages));

  const paused = shop.status === "Paused";

  if (result.items.length === 0) {
    return paused ? (
      <EmptyState
        title="Aucun article"
        description="Cette boutique est en pause : reprends-la pour y publier un article."
      />
    ) : (
      <EmptyState
        title="Aucun article"
        description="Publie ton premier article dans cette boutique."
        action={
          <Button asChild>
            <Link href={`/vendre?boutique=${shop.id}`}>Vendre un article</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-base font-bold">{describeCount(result.totalCount)}</p>
          <p className="text-sm text-muted-fg">
            Tous les statuts sont listés. Ouvre un article pour voir et traiter ses offres.
          </p>
        </div>
        {paused ? null : (
          <Button asChild>
            <Link href={`/vendre?boutique=${shop.id}`}>Nouvel article</Link>
          </Button>
        )}
      </div>

      {paused ? (
        <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            Boutique en pause : ses articles ne sont plus dans le catalogue et n&apos;acceptent plus de nouvelle offre.
            Les réservations et paiements déjà en cours continuent.
          </span>
        </p>
      ) : null}

      <ItemGrid items={result.items} alwaysShowStatus />
      <Pagination page={page} totalPages={pages} hrefFor={(target) => shopTabHref(shop.id, "articles", target)} />
    </div>
  );
}
