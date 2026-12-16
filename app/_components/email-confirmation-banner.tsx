import Link from "next/link";
import { Mail } from "lucide-react";

import { getSession } from "@/lib/current-user";

/**
 * Bandeau discret sous l'en-tête tant que l'adresse e-mail du compte n'est pas confirmée : sans elle, on ne peut ni publier,
 * ni faire d'offre, ni réserver. Dépend de la session (cookie) : doit rester sous <Suspense>.
 */
export async function EmailConfirmationBanner() {
  const session = await getSession();
  if (!session || session.user.emailConfirmed) return null;

  return (
    <div role="region" aria-label="Adresse e-mail à confirmer" className="border-b-2 border-ink bg-brand-soft">
      <div className="page-container flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
        <Mail aria-hidden="true" className="size-4 shrink-0" />
        <span>Confirme ton adresse e-mail pour publier, faire une offre ou réserver.</span>
        <Link href="/compte/securite" className="font-bold underline underline-offset-4">
          Confirmer mon adresse
        </Link>
      </div>
    </div>
  );
}
