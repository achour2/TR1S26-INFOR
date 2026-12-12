"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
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
import type { FormState } from "@/types";

type Props = {
  /** Server Action déjà liée à l'élément à supprimer (ex. supprimerVoyage.bind(null, id)). */
  action: () => Promise<FormState | void>;
  title: string;
  description: string;
  label?: string;
  size?: "default" | "sm";
};

/** Bouton de suppression avec confirmation. La suppression s'exécute sur le serveur. */
export default function ConfirmDeleteButton({ action, title, description, label = "Supprimer", size = "default" }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirmer() {
    startTransition(async () => {
      const result = await action();
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Supprimé.");
      }
      setOpen(false);
    });
  }

  return (
    <>
      <Button variant="destructive" size={size} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden />
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button variant="destructive" onClick={confirmer} disabled={pending}>
              {pending ? "Suppression…" : "Confirmer la suppression"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
