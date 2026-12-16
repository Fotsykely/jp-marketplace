import Link from "next/link";

import { cn } from "@/lib/utils";

export type LinkTab = { id: string; label: string; href: string };

/**
 * Sections d'une page de compte. Ce sont de vrais liens (la section vit dans l'URL), pas des `role="tab"` :
 * l'onglet actif se repère à `aria-current` et au fond noir, pas à la couleur seule.
 */
export function LinkTabs({ tabs, active, label }: { tabs: readonly LinkTab[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="mb-6 overflow-x-auto border-b-2 border-ink">
      <ul className="flex gap-2">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id}>
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center border-2 border-b-0 border-ink px-4 text-sm font-bold uppercase tracking-wide whitespace-nowrap",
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
