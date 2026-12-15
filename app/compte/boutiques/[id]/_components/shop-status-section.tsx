import { pauseShopAction, resumeShopAction } from "@/app/_actions/shops";
import { ActionForm } from "@/components/ui/action-form";
import { Badge } from "@/components/ui/badge";
import type { Shop } from "@/domain/shops/shop";
import { SHOP_STATUS_LABELS } from "@/lib/labels";

/** Mettre la boutique en pause ou la remettre en ligne. Réversible en un clic : pas de confirmation. */
export function ShopStatusSection({ shop }: { shop: Shop }) {
  const paused = shop.status === "Paused";

  return (
    <section aria-labelledby="titre-statut" className="flex flex-col gap-4 border-2 border-ink bg-paper p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="titre-statut" className="text-2xl font-bold uppercase tracking-tight">
          Statut
        </h2>
        <Badge variant={paused ? "muted" : "brand"}>{SHOP_STATUS_LABELS[shop.status]}</Badge>
      </div>

      {paused ? (
        <>
          <p className="text-base">
            Ta boutique est masquée : sa vitrine répond « introuvable », ses articles ne sont plus dans le catalogue et
            elle n&apos;accepte plus de nouvelle offre. Les réservations et paiements déjà en cours continuent.
          </p>
          <ActionForm
            action={resumeShopAction}
            fields={{ shopId: shop.id }}
            label="Reprendre la boutique"
            pendingLabel="Remise en ligne…"
          />
        </>
      ) : (
        <>
          <p className="text-base">Ta boutique est visible par tout le monde. En la mettant en pause :</p>
          <ul className="list-disc pl-6 text-base">
            <li>sa vitrine disparaît (elle répond « introuvable ») ;</li>
            <li>ses articles quittent le catalogue ;</li>
            <li>elle n&apos;accepte plus de nouvelle offre ;</li>
            <li>les réservations et paiements déjà en cours continuent.</li>
          </ul>
          <p className="text-sm text-muted-fg">Tu peux la reprendre à tout moment.</p>
          <ActionForm
            action={pauseShopAction}
            fields={{ shopId: shop.id }}
            label="Mettre en pause"
            pendingLabel="Mise en pause…"
            variant="outline"
          />
        </>
      )}
    </section>
  );
}
