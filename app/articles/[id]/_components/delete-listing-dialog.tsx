"use client";

import { Trash2 } from "lucide-react";

import { deleteListingAction } from "@/app/_actions/listings";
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

export function DeleteListingDialog({ itemId, title }: { itemId: string; title: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Trash2 aria-hidden="true" /> Supprimer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Supprimer l&apos;annonce ?</DialogTitle>
          <DialogDescription>
            « {title} » sera définitivement supprimée, avec ses photos et ses offres. Cette action est
            irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Garder l&apos;annonce</Button>
          </DialogClose>
          <ActionForm
            action={deleteListingAction}
            fields={{ itemId }}
            label="Supprimer définitivement"
            pendingLabel="Suppression…"
            variant="danger"
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
