import Link from "next/link";

import { cn } from "@/lib/utils";
import { SHOP_TABS, shopTabHref, type ShopTabId } from "../shop-tabs";

/**
 * Navigation entre les sections de la boutique. Ce sont de vrais liens (la section vit dans l'URL), pas des
 * `role="tab"` : l'onglet actif se repère à `aria-current` et au fond noir, pas à la couleur seule.
 */
export function ShopTabNav({ shopId, active }: { shopId: string; active: ShopTabId }) {
  return (
    <nav aria-label="Sections de la boutique" className="overflow-x-auto border-b-2 border-ink">
      <ul className="flex gap-2">
        {SHOP_TABS.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id}>
              <Link
                href={shopTabHref(shopId, tab.id)}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center border-2 border-b-0 border-ink px-4 text-sm font-bold uppercase tracking-wide",
                  current ? "bg-ink text-brand" : "bg-paper text-ink hover:bg-brand",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
