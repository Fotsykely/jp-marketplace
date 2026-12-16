import type { Metadata } from "next";
import { Suspense } from "react";
import { Info } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { distinctPhones } from "@/domain/users/phone";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { AccountPage } from "../account-page";
import { ContactForm, type PhoneSuggestion } from "./_components/contact-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const BASE = "/compte/coordonnees";

export const metadata: Metadata = { title: "Mes coordonnées", robots: { index: false, follow: false } };

export default function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Mes coordonnées">
      <div className="max-w-2xl">
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <ContactSettings searchParams={searchParams} />
        </Suspense>
      </div>
    </AccountPage>
  );
}

async function ContactSettings({ searchParams }: { searchParams: SearchParams }) {
  const rawNext = (await searchParams).next;
  // Chemin interne seulement : jamais une URL libre. Vide si absent ou refusé.
  const next = safeRedirectPath(Array.isArray(rawNext) ? rawNext[0] : rawNext, "");

  const { token, user } = await requireSession(next ? `${BASE}?next=${encodeURIComponent(next)}` : BASE);
  const { shops } = await listMyShops.execute({ token });

  // Un numéro déjà connu du compte (celui d'une boutique) : un clic plutôt que de le ressaisir.
  const knownPhones = distinctPhones(shops.map((shop) => shop.contactPhone));
  const saved = distinctPhones([user.phoneNumber]);
  const suggestions: PhoneSuggestion[] = knownPhones
    .filter((phone) => !saved.length || phone.replace(/\D/g, "") !== saved[0].replace(/\D/g, ""))
    .map((phone) => {
      const shop = shops.find((candidate) => candidate.contactPhone?.trim() === phone);
      const owner = shops.filter((candidate) => candidate.contactPhone).length > 1 && shop ? `« ${shop.name} »` : "ma boutique";
      return { phone, label: `Utiliser le numéro de ${owner}` };
    });

  return (
    <div className="flex flex-col gap-6">
      {next ? (
        <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            Pour réserver ou négocier, l&apos;autre personne doit pouvoir te joindre. Ajoute ton numéro : tu reviens ensuite
            sur l&apos;article.
          </span>
        </p>
      ) : null}
      <div className="border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
        <ContactForm
          phoneNumber={user.phoneNumber ?? ""}
          isWhatsApp={user.phoneNumber ? user.phoneIsWhatsApp : true}
          suggestions={suggestions}
          next={next}
        />
      </div>
    </div>
  );
}
