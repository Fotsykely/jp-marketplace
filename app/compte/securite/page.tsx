import type { Metadata } from "next";
import { Suspense } from "react";

import { logoutEverywhereAction } from "@/app/(auth)/actions";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/current-user";
import { AccountPage } from "../account-page";

export const metadata: Metadata = { title: "Sécurité", robots: { index: false, follow: false } };

export default function SecurityPage() {
  return (
    <AccountPage title="Sécurité">
      <div className="max-w-2xl">
        <Suspense fallback={<Skeleton className="h-56 w-full" />}>
          <SecuritySettings />
        </Suspense>
      </div>
    </AccountPage>
  );
}

async function SecuritySettings() {
  await requireSession("/compte/securite");

  return (
    <div className="flex flex-col gap-6">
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
