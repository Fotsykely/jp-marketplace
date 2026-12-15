"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

/**
 * Partage la vitrine : la feuille de partage du système quand le navigateur en a une (surtout sur mobile),
 * sinon copie du lien. L'adresse complète se construit au clic, à partir de l'origine où la page est servie.
 */
export function ShareButton({ title, path }: { title: string; path: string }) {
  async function share() {
    const url = new URL(path, window.location.origin).toString();

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch (error) {
        // Fermer la feuille de partage n'est pas une erreur.
        if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("Le partage a échoué.");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié.");
    } catch {
      toast.error("Copie impossible : copie l'adresse depuis la barre de ton navigateur.");
    }
  }

  return (
    <Button type="button" variant="outline" onClick={() => void share()}>
      <Share2 aria-hidden="true" /> Partager
    </Button>
  );
}
