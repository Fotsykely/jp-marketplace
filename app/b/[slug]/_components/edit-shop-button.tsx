import Link from "next/link";
import { Pencil } from "lucide-react";

import { shopTabHref } from "@/app/compte/boutiques/[id]/shop-tabs";
import { Button } from "@/components/ui/button";
import { loadOwnedShop } from "./load-owned-shop";

/** « Modifier » (réglages de la boutique) : réservé au propriétaire. Sous <Suspense>. */
export async function EditShopButton({ shopId }: { shopId: string }) {
  const shop = await loadOwnedShop(shopId);
  if (!shop) return null;

  return (
    <Button asChild>
      <Link href={shopTabHref(shop.id, "reglages")}>
        <Pencil aria-hidden="true" /> Modifier
      </Link>
    </Button>
  );
}
