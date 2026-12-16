import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { loadOwnedShop } from "./load-owned-shop";

/** « Ajouter un article » à cette boutique : réservé au propriétaire. Sous <Suspense>. */
export async function AddItemButton({ shopId }: { shopId: string }) {
  const shop = await loadOwnedShop(shopId);
  if (!shop) return null;

  return (
    <Button asChild>
      <Link href={`/vendre?boutique=${shop.id}`}>
        <Plus aria-hidden="true" /> Ajouter un article
      </Link>
    </Button>
  );
}
