"use client";

import type { ReactNode } from "react";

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

type ConfirmDialogProps = {
  triggerLabel: string;
  /** Icône placée avant le texte du déclencheur. */
  triggerIcon?: ReactNode;
  /** Nom accessible du déclencheur quand le texte seul ne suffit pas (ex. « Retirer la photo 2 »). */
  triggerAriaLabel?: string;
  triggerVariant?: ButtonProps["variant"];
  triggerSize?: ButtonProps["size"];
  disabled?: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /** Texte du bouton qui ferme la boîte sans rien faire. */
  cancelLabel?: string;
  confirmVariant?: ButtonProps["variant"];
  /** Appelée quand la personne confirme ; la boîte se ferme aussitôt, le suivi (attente, toast) est à l'appelant. */
  onConfirm: () => void;
};

/**
 * Confirmation avant une action qui part d'une fonction cliente (retirer une image, par exemple).
 * Pour une action serveur envoyée par formulaire, voir `ConfirmActionDialog`.
 */
export function ConfirmDialog({
  triggerLabel,
  triggerIcon,
  triggerAriaLabel,
  triggerVariant = "outline",
  triggerSize,
  disabled,
  title,
  description,
  confirmLabel,
  cancelLabel = "Retour",
  confirmVariant = "danger",
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size={triggerSize} disabled={disabled} aria-label={triggerAriaLabel}>
          {triggerIcon}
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
          <DialogClose asChild>
            <Button variant={confirmVariant} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
