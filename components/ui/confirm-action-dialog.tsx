"use client";

import type { ReactNode } from "react";

import { ActionForm } from "@/components/ui/action-form";
import { Button, type ButtonProps } from "@/components/ui/button";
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
import type { FormState } from "@/lib/form-state";

type ConfirmActionDialogProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  /** Champs cachés envoyés à l'action (identifiants). */
  fields: Record<string, string>;
  triggerLabel: string;
  triggerVariant?: ButtonProps["variant"];
  triggerSize?: ButtonProps["size"];
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  /** Texte du bouton qui ferme la boîte sans rien faire. */
  cancelLabel?: string;
  confirmVariant?: ButtonProps["variant"];
};

/**
 * Action qui engage ou qu'on ne peut pas défaire (réserver, vendre, annuler) : une boîte de dialogue explique les
 * conséquences avant l'envoi. Une fois l'action réussie, la page se rafraîchit et le bouton disparaît, avec sa boîte.
 */
export function ConfirmActionDialog({
  action,
  fields,
  triggerLabel,
  triggerVariant,
  triggerSize,
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel = "Retour",
  confirmVariant,
}: ConfirmActionDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size={triggerSize}>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{cancelLabel}</Button>
          </DialogClose>
          <ActionForm
            action={action}
            fields={fields}
            label={confirmLabel}
            pendingLabel={pendingLabel}
            variant={confirmVariant}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
