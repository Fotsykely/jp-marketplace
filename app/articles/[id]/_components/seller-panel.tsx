import Link from "next/link";
import { Pencil } from "lucide-react";
import { Suspense } from "react";

import { cancelReservationAction } from "@/app/_actions/trading";
import { ActionForm } from "@/components/ui/action-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItemDetail } from "@/domain/items/item";
import { canCancelReservation, canDeleteItem, canEditItem } from "@/domain/items/item-rules";
import { DeleteListingDialog } from "./delete-listing-dialog";
import { OffersPanel } from "./offers-panel";

export function SellerPanel({ item, token }: { item: ItemDetail; token: string }) {
  const userId = item.seller.id;

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4 bg-brand-soft p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide">C&apos;est ton annonce</h2>
        <div className="flex flex-wrap gap-3">
          {canEditItem(item, userId) ? (
            <Button asChild variant="outline">
              <Link href={`/articles/${item.id}/modifier`}>
                <Pencil aria-hidden="true" /> Modifier
              </Link>
            </Button>
          ) : null}
          {canDeleteItem(item, userId) ? <DeleteListingDialog itemId={item.id} title={item.title} /> : null}
        </div>
        {canCancelReservation(item, userId) ? (
          <div className="flex flex-col gap-2">
            <p className="text-base">
              Cet article est réservé. Si l&apos;acheteur ne paie pas, tu peux annuler la réservation pour le
              remettre en vente.
            </p>
            <ActionForm
              action={cancelReservationAction}
              fields={{ itemId: item.id }}
              label="Annuler la réservation"
              pendingLabel="Annulation…"
              variant="outline"
            />
          </div>
        ) : null}
      </Card>

      <Suspense fallback={<Skeleton className="h-40" />}>
        <OffersPanel itemId={item.id} itemStatus={item.status} token={token} />
      </Suspense>
    </div>
  );
}
