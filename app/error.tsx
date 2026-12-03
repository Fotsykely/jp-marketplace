"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-container flex flex-col items-start gap-5 py-16 md:py-24">
      <p className="border-2 border-ink bg-brand px-3 py-1 text-sm font-bold uppercase tracking-wide">Erreur</p>
      <h1 className="text-5xl font-bold uppercase tracking-tight md:text-7xl">Oups.</h1>
      <p role="alert" className="max-w-lg text-lg text-muted-fg">
        Un problème est survenu. Réessaie dans un instant ; si ça persiste, le service est peut-être en maintenance.
      </p>
      <Button size="lg" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
