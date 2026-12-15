"use client";

import { Trash2 } from "lucide-react";

import { deleteShopAction } from "@/app/_actions/shops";
import { ActionForm } from "@/components/ui/action-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteShopDialog({ shopId, name }: { shopId: string; name: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Trash2 aria-hidden="true" /> Supprimer la boutique
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Supprimer la boutique ?</DialogTitle>
          <DialogDescription>
            « {name} » sera définitivement supprimée, avec ses articles disponibles. C&apos;est impossible tant qu&apos;un
            article est réservé, vendu ou payé : mets alors la boutique en pause. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Garder la boutique</Button>
          </DialogClose>
          {/* Un refus de l'API (409) s'affiche sous ce bouton, avec son message. */}
          <ActionForm
            action={deleteShopAction}
            fields={{ shopId }}
            label="Supprimer définitivement"
            pendingLabel="Suppression…"
            variant="danger"
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
