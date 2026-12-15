import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Shop } from "@/domain/shops/shop";
import { shopPath } from "@/domain/shops/shop-rules";
import { SHOP_STATUS_LABELS } from "@/lib/labels";
import { ShopAvatar } from "./shop-avatar";

function describeItems(count: number): string {
  if (count === 0) return "Aucun article disponible";
  return count === 1 ? "1 article disponible" : `${count} articles disponibles`;
}

/** Une boutique dans « Mes boutiques » (vue du propriétaire). */
export function ShopCard({ shop }: { shop: Shop }) {
  const paused = shop.status === "Paused";
  const details = [shop.city, describeItems(shop.availableItemsCount)].filter(Boolean).join(" · ");

  return (
    <Card className="flex h-full flex-col gap-4 p-4">
      <div className="flex items-start gap-3">
        <ShopAvatar name={shop.name} logoUrl={shop.logoUrl} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-bold">{shop.name}</h2>
          <p className="truncate text-sm text-muted-fg">{shopPath(shop.slug)}</p>
        </div>
        <Badge variant={paused ? "muted" : "brand"}>{SHOP_STATUS_LABELS[shop.status]}</Badge>
      </div>

      <p className="text-sm text-muted-fg">{details}</p>
      {paused ? (
        <p className="text-sm text-muted-fg">
          Vitrine masquée et articles hors du catalogue tant que la boutique est en pause.
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-3">
        <Button asChild>
          <Link href={`/compte/boutiques/${shop.id}`}>Gérer</Link>
        </Button>
        {paused ? null : (
          <Button asChild variant="outline">
            <Link href={shopPath(shop.slug)}>Voir la vitrine</Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
