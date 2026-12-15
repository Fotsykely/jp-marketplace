import type { Shop } from "@/domain/shops/shop";
import { DeleteShopDialog } from "./delete-shop-dialog";

/** Zone dangereuse : la seule action irréversible de la page, séparée du reste et confirmée dans un dialogue. */
export function DeleteShopSection({ shop }: { shop: Shop }) {
  return (
    <section aria-labelledby="titre-suppression" className="flex flex-col gap-4 border-2 border-danger bg-paper p-5 md:p-6">
      <h2 id="titre-suppression" className="text-2xl font-bold uppercase tracking-tight text-danger">
        Supprimer la boutique
      </h2>
      <p className="text-base">
        La suppression efface la boutique et ses articles disponibles, et libère une place sur ton compte. Si tu veux
        seulement t&apos;absenter, la pause est réversible.
      </p>
      <div>
        <DeleteShopDialog shopId={shop.id} name={shop.name} />
      </div>
    </section>
  );
}
