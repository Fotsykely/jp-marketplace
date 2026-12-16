import { Badge } from "@/components/ui/badge";
import type { ItemStatus } from "@/domain/items/item";
import type { OfferStatus } from "@/domain/offers/offer";
import { ITEM_STATUS_LABELS, OFFER_STATUS_LABELS } from "@/lib/labels";

const ITEM_VARIANT = { Available: "brand", Reserved: "ink", Sold: "strike" } as const;
const OFFER_VARIANT = {
  Pending: "outline",
  Accepted: "brand",
  Declined: "muted",
  Cancelled: "mutedStrike",
  Countered: "muted",
} as const;

export function ItemStatusBadge({ status, className }: { status: ItemStatus; className?: string }) {
  return (
    <Badge variant={ITEM_VARIANT[status]} className={className}>
      {ITEM_STATUS_LABELS[status]}
    </Badge>
  );
}

export function OfferStatusBadge({ status, className }: { status: OfferStatus; className?: string }) {
  return (
    <Badge variant={OFFER_VARIANT[status]} className={className}>
      {OFFER_STATUS_LABELS[status]}
    </Badge>
  );
}
