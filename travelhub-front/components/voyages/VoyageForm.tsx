"use client";

import { useActionState } from "react";
import Link from "next/link";
import { enregistrerVoyage } from "@/actions/voyages";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/common/Field";
import ErrorMessage from "@/components/common/ErrorMessage";
import { STATUTS, type FormState, type Voyage } from "@/types";

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const textareaClass =
  "min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Formulaire de création / modification d'un voyage.
 * Client Component (état, validation en direct) ; l'envoi passe par une Server Action.
 */
export default function VoyageForm({ voyage }: { voyage?: Voyage }) {
  const [state, formAction, pending] = useActionState(
    enregistrerVoyage.bind(null, voyage?.id ?? null),
    {} as FormState,
  );
  // Après une erreur, on réaffiche ce que l'utilisateur avait saisi
  const v = (champ: keyof Voyage) => state.values?.[champ] ?? (voyage ? String(voyage[champ] ?? "") : "");
  const err = (champ: string) => state.fieldErrors?.[champ]?.[0];
  const cle = JSON.stringify(state.values ?? {}); // remonte les champs quand les valeurs changent

  return (
    <form action={formAction} className="grid max-w-xl gap-4" key={cle}>
      {state.error && <ErrorMessage message={state.error} />}

      <Field id="titre" label="Titre" error={err("titre")}>
        <Input id="titre" name="titre" defaultValue={v("titre")} required minLength={3} maxLength={100} aria-invalid={!!err("titre")} />
      </Field>

      <Field id="description" label="Description" error={err("description")}>
        <textarea id="description" name="description" defaultValue={v("description")} required maxLength={1000} className={textareaClass} aria-invalid={!!err("description")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="date_Debut" label="Date de début" error={err("date_Debut")}>
          <Input id="date_Debut" name="date_Debut" type="date" defaultValue={v("date_Debut")} required aria-invalid={!!err("date_Debut")} />
        </Field>
        <Field id="date_Fin" label="Date de fin" error={err("date_Fin")}>
          <Input id="date_Fin" name="date_Fin" type="date" defaultValue={v("date_Fin")} required aria-invalid={!!err("date_Fin")} />
        </Field>
      </div>

      <Field id="status" label="Statut" error={err("status")}>
        <select id="status" name="status" defaultValue={v("status") || "planifie"} className={selectClass}>
          {STATUTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : voyage ? "Enregistrer les modifications" : "Créer le voyage"}
        </Button>
        <Link href={voyage ? `/voyages/${voyage.id}` : "/voyages"} className={buttonVariants({ variant: "outline" })}>
          Annuler
        </Link>
      </div>
    </form>
  );
}
