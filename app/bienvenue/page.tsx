import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { createDefaultShopAction } from "@/app/_actions/shops";
import { ActionForm } from "@/components/ui/action-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShopAvatar } from "@/components/shop/shop-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { listMyShops } from "@/infrastructure/container/shops";
import { requireSession } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";

export const metadata: Metadata = {
  title: "Bienvenue",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function WelcomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="page-container max-w-2xl py-10 md:py-16">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Welcome({ searchParams }: { searchParams: SearchParams }) {
  const { token, user } = await requireSession("/bienvenue");
  const raw = (await searchParams).next;
  const next = safeRedirectPath(Array.isArray(raw) ? raw[0] : raw);

  // Cette page ne sert qu'à ouvrir la première boutique : qui en a déjà une n'a rien à y faire.
  const mine = await listMyShops.execute({ token });
  if (mine.used > 0) redirect(next);

  return (
    <Card className="flex flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold uppercase tracking-tight">Bienvenue, {user.userName} !</h1>
        <p className="text-base text-muted-fg">
          Ton compte est créé. Pour vendre, il te faut une boutique : c&apos;est elle que voient les acheteurs sur tes
          annonces.
        </p>
      </div>

      <div className="flex items-center gap-4 border-2 border-ink bg-muted p-4">
        <ShopAvatar name={user.userName} logoUrl={null} className="size-12" sizes="48px" />
        <div className="flex min-w-0 flex-col">
          <span className="text-sm text-muted-fg">Ta boutique s&apos;appellerait</span>
          <span className="truncate text-lg font-bold">{user.userName}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        {/* Un refus (adresse introuvable, déjà une boutique…) s'affiche sous ce bouton, avec son message. */}
        <ActionForm
          action={createDefaultShopAction}
          fields={{}}
          label="Vendre sous mon nom"
          pendingLabel="Création…"
          size="lg"
        />
        <Button asChild variant="outline" size="lg">
          <Link href="/compte/boutiques/nouvelle?pour=vendre">Choisir un autre nom</Link>
        </Button>
        <Button asChild variant="ghost" size="lg">
          <Link href={next}>Plus tard</Link>
        </Button>
      </div>

      <p className="border-t-2 border-ink pt-4 text-sm text-muted-fg">
        Tu pourras changer son nom, son adresse, ajouter un logo et une bannière, ou la mettre en pause depuis « Mes
        boutiques ».
      </p>
    </Card>
  );
}
