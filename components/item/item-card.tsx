import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";

import { ShopAvatar } from "@/components/shop/shop-avatar";
import type { ItemSummary } from "@/domain/items/item";
import { formatPrice } from "@/lib/format";
import { CONDITION_LABELS } from "@/lib/labels";
import { ItemStatusBadge } from "./status-badge";

export const ITEM_CARD_IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

/**
 * `alwaysShowStatus` : le catalogue ne signale que les articles réservés ou vendus (un article « disponible » est
 * la norme). Dans une liste qui mélange les statuts, comme celle du propriétaire, chaque carte porte son libellé.
 */
export function ItemCard({ item, alwaysShowStatus = false }: { item: ItemSummary; alwaysShowStatus?: boolean }) {
  const details = [item.brand, item.size].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/articles/${item.id}`}
      className="press flex h-full flex-col border-2 border-ink bg-paper"
    >
      <div className="relative aspect-[4/5] border-b-2 border-ink bg-muted">
        {item.coverPhotoUrl ? (
          <Image
            src={item.coverPhotoUrl}
            alt=""
            fill
            sizes={ITEM_CARD_IMAGE_SIZES}
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-fg">
            <ImageOff aria-hidden="true" className="size-10" />
            <span className="sr-only">Pas de photo</span>
          </div>
        )}
        {alwaysShowStatus || item.status !== "Available" ? (
          <ItemStatusBadge status={item.status} className="absolute top-2 left-2" />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-lg font-bold">{formatPrice(item.price)}</p>
        <h3 className="line-clamp-2 text-base font-medium">{item.title}</h3>
        {details ? <p className="text-sm text-muted-fg">{details}</p> : null}
        <p className="text-sm text-muted-fg">{CONDITION_LABELS[item.condition]}</p>
        {/* Texte seul : la carte entière est déjà un lien, on ne peut pas y imbriquer celui de la boutique. */}
        <div className="mt-auto flex items-center gap-2 pt-1 text-sm text-muted-fg">
          <ShopAvatar name={item.shop.name} logoUrl={item.shop.logoUrl} className="size-5 border text-xs" sizes="20px" />
          <span className="truncate">par {item.shop.name}</span>
        </div>
      </div>
    </Link>
  );
}
