import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page-container flex flex-col items-start gap-5 py-16 md:py-24">
      <p className="border-2 border-ink bg-brand px-3 py-1 text-sm font-bold uppercase tracking-wide">Erreur 404</p>
      <h1 className="text-5xl font-bold uppercase tracking-tight md:text-7xl">Introuvable.</h1>
      <p className="max-w-lg text-lg text-muted-fg">
        Cette page n&apos;existe pas ou plus. L&apos;annonce a peut-être été supprimée par son vendeur.
      </p>
      <Button asChild size="lg">
        <Link href="/catalogue">Retour au catalogue</Link>
      </Button>
    </div>
  );
}
