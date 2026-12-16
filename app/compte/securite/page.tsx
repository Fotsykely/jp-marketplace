import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Info } from "lucide-react";

import { logoutEverywhereAction, resendConfirmationAction } from "@/app/(auth)/actions";
import { ActionForm } from "@/components/ui/action-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { AccountPage } from "../account-page";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const BASE = "/compte/securite";

export const metadata: Metadata = { title: "Sécurité", robots: { index: false, follow: false } };

export default function SecurityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AccountPage title="Sécurité">
      <div className="max-w-2xl">
        <Suspense fallback={<Skeleton className="h-56 w-full" />}>
          <SecuritySettings searchParams={searchParams} />
        </Suspense>
      </div>
    </AccountPage>
  );
}

async function SecuritySettings({ searchParams }: { searchParams: SearchParams }) {
  const rawNext = (await searchParams).next;
  // Chemin interne seulement : jamais une URL libre. Vide si absent ou refusé.
  const next = safeRedirectPath(Array.isArray(rawNext) ? rawNext[0] : rawNext, "");

  const { user } = await requireSession(next ? `${BASE}?next=${encodeURIComponent(next)}` : BASE);

  return (
    <div className="flex flex-col gap-6">
      {next && !user.emailConfirmed ? (
        <p className="flex items-start gap-3 border-2 border-ink bg-brand-soft p-4 text-base">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            Pour publier, négocier ou réserver, ton adresse e-mail doit être confirmée. Ouvre le lien de l&apos;e-mail que tu as
            reçu, ou demande-en un nouveau ci-dessous.
          </span>
        </p>
      ) : null}
      <section className="flex flex-col gap-4 border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold uppercase tracking-tight">Mon adresse e-mail</h2>
          <Badge variant={user.emailConfirmed ? "brand" : "outline"}>{user.emailConfirmed ? "Confirmée" : "Non confirmée"}</Badge>
        </div>
        <p className="text-base font-bold break-all">{user.email}</p>
        {user.emailConfirmed ? (
          <>
            <p className="text-base">Ton adresse est confirmée : tu peux publier, faire des offres et réserver.</p>
            {next ? (
              <div>
                <Button asChild>
                  <Link href={next}>Reprendre là où tu en étais</Link>
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-base">
              Tant qu&apos;elle n&apos;est pas confirmée, tu ne peux ni publier, ni faire d&apos;offre, ni réserver. Ouvre le lien
              de l&apos;e-mail de bienvenue (il est valable 3 jours), ou demande-en un nouveau : tu peux en recevoir un toutes les
              2 minutes.
            </p>
            <ActionForm
              action={resendConfirmationAction}
              fields={{}}
              label="Renvoyer l'e-mail de confirmation"
              pendingLabel="Envoi…"
              className="w-fit"
            />
          </>
        )}
      </section>
      <section className="flex flex-col gap-4 border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
        <h2 className="text-xl font-bold uppercase tracking-tight">Mes sessions</h2>
        <p className="text-base">
          Tu restes connecté pendant 7 jours sur chaque appareil. Si tu as utilisé un ordinateur partagé, ou si quelqu&apos;un
          d&apos;autre a pu accéder à ton compte, déconnecte-toi partout : chaque appareil, celui-ci compris, devra
          se reconnecter avec ton mot de passe.
        </p>
        <div>
          <ConfirmActionDialog
            action={logoutEverywhereAction}
            fields={{}}
            triggerLabel="Se déconnecter de tous les appareils"
            triggerVariant="danger"
            title="Te déconnecter de tous tes appareils ?"
            description="Toutes tes sessions seront fermées, y compris celle-ci. Tu seras renvoyé vers la page de connexion."
            confirmLabel="Me déconnecter partout"
            pendingLabel="Déconnexion…"
            confirmVariant="danger"
          />
        </div>
      </section>
    </div>
  );
}
