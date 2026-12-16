import Link from "next/link";

import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-2 border-ink bg-brand">
      <div className="page-container grid gap-8 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-3">
          <Logo />
          <p className="max-w-sm text-base font-medium">
            Achète et vends des vêtements de seconde main entre particuliers. Une 2e vie, c&apos;est mieux que
            le fond du placard.
          </p>
        </div>
        <nav aria-label="Explorer">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide">Explorer</h2>
          <ul className="flex flex-col gap-1 font-medium">
            <li>
              <Link href="/catalogue" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Catalogue
              </Link>
            </li>
            <li>
              <Link href="/#comment-ca-marche" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Comment ça marche
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Mon compte">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide">Mon compte</h2>
          <ul className="flex flex-col gap-1 font-medium">
            <li>
              <Link href="/vendre" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Vendre un article
              </Link>
            </li>
            <li>
              <Link href="/compte/ventes" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Mes ventes
              </Link>
            </li>
            <li>
              <Link href="/compte/offres" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Mes achats
              </Link>
            </li>
            <li>
              <Link href="/compte/favoris" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Mes favoris
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t-2 border-ink">
        <p className="page-container py-4 text-sm font-medium">© JP Marketplace. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
