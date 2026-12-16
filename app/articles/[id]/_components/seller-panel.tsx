import Link from "next/link";
import { Info, Pencil } from "lucide-react";
import { Suspense } from "react";

import { markSoldAction } from "@/app/_actions/trading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItemDetail } from "@/domain/items/item";
import { canDeleteItem, canEditItem, canMarkSold } from "@/domain/items/item-rules";
import { DeleteListingDialog } from "./delete-listing-dialog";
import { SellerNegotiation } from "./seller-negotiation";

export function SellerPanel({ item, token, hasPhone }: { item: ItemDetail; token: string; hasPhone: boolean }) {
  const userId = item.seller.id;
  const soldElsewhere = item.status === "Available" && canMarkSold(item, userId);

  return (
    <div className="flex flex-col gap-4">
      {hasPhone ? null : (
        <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            Sans numéro de téléphone, tu ne pourras ni accepter une offre ni répondre à une contre-offre : l&apos;acheteur
            doit pouvoir te joindre.{" "}
            <Link
              href={`/compte/coordonnees?next=${encodeURIComponent(`/articles/${item.id}`)}`}
              className="font-bold underline underline-offset-4"
            >
              Ajouter mon numéro
            </Link>
          </span>
        </p>
      )}

      <Card className="flex flex-col gap-4 bg-brand-soft p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide">C&apos;est ton annonce</h2>
        {item.status === "Sold" ? <p className="text-base">Cet article est vendu.</p> : null}
        <div className="flex flex-wrap gap-3">
          {canEditItem(item, userId) ? (
            <Button asChild variant="outline">
              <Link href={`/articles/${item.id}/modifier`}>
                <Pencil aria-hidden="true" /> Modifier
              </Link>
            </Button>
          ) : null}
          {canDeleteItem(item, userId) ? <DeleteListingDialog itemId={item.id} title={item.title} /> : null}
          {soldElsewhere ? (
            <ConfirmActionDialog
              action={markSoldAction}
              fields={{ itemId: item.id }}
              triggerLabel="Vendu ailleurs"
              triggerVariant="outline"
              title="Marquer comme vendu ailleurs ?"
              description="À utiliser si tu as vendu cet article en dehors de JP Marketplace (Facebook, en main propre…). L'annonce passe en « Vendu » et les offres en attente sont refusées. C'est définitif."
              confirmLabel="Oui, il est vendu"
              pendingLabel="Enregistrement…"
              cancelLabel="Pas encore"
            />
          ) : null}
        </div>
      </Card>

      <Suspense fallback={<Skeleton className="h-40" />}>
        <SellerNegotiation item={item} token={token} />
      </Suspense>
    </div>
  );
}
