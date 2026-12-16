"use client";

import { useLayoutEffect, useState, type MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * « Annuler » d'un formulaire d'annonce : part tout de suite si rien n'a été saisi, sinon demande confirmation.
 * À placer dans le `<form>`, dont il lit les champs au moment du clic.
 */
export function CancelListingButton({
  hasChanges,
  warning,
  onLeave,
  disabled,
}: {
  hasChanges: (current: FormData) => boolean;
  /** Ce que l'on perd en partant, affiché dans la confirmation. */
  warning: string;
  onLeave: () => void;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  // Next garde la page en mémoire quand on la quitte : la boîte ne doit pas être encore ouverte au retour.
  useLayoutEffect(() => () => setConfirming(false), []);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const { form } = event.currentTarget;
    if (form && hasChanges(new FormData(form))) setConfirming(true);
    else onLeave();
  }

  return (
    <>
      <Button variant="outline" size="lg" disabled={disabled} onClick={handleClick}>
        Annuler
      </Button>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Es-tu sûr de vouloir annuler ?</DialogTitle>
            <DialogDescription>{warning}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Continuer la saisie</Button>
            </DialogClose>
            <Button variant="danger" onClick={onLeave}>
              Oui, annuler
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
