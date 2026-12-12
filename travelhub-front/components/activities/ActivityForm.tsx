"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { enregistrerActivite } from "@/actions/destinations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/common/Field";
import ErrorMessage from "@/components/common/ErrorMessage";
import type { Activite, FormState } from "@/types";

type Props = {
  voyageId: number;
  destinationId: number;
  /** Séjour de la destination : la date de l'activité doit être comprise dedans. */
  dateMin: string;
  dateMax: string;
  activite?: Activite; // présent = modification
};

const CATEGORIES = ["Visite", "Restauration", "Transport", "Hébergement", "Loisir", "Autre"];

/** Ajout ou modification d'une activité (mutation GraphQL via Server Action). */
export default function ActivityForm({ voyageId, destinationId, dateMin, dateMax, activite }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await enregistrerActivite(voyageId, destinationId, activite ? Number(activite.id) : null, prev, formData);
    if (result.ok) {
      // succès : notification et fermeture du formulaire (appelé dans la transition du formulaire)
      toast.success(activite ? "Activité modifiée." : "Activité ajoutée.");
      setOuvert(false);
    }
    return result;
  }, {} as FormState);

  if (!ouvert) {
    return (
      <Button variant={activite ? "outline" : "default"} size={activite ? "sm" : "default"} onClick={() => setOuvert(true)}>
        {activite ? <Pencil aria-hidden /> : <Plus aria-hidden />}
        {activite ? "Modifier" : "Ajouter une activité"}
      </Button>
    );
  }

  const v = (champ: keyof Activite) => state.values?.[champ] ?? (activite ? String(activite[champ]) : "");
  const err = (champ: string) => state.fieldErrors?.[champ]?.[0];
  const p = activite ? `act-${activite.id}` : "act-new";

  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4" key={JSON.stringify(state.values ?? {})}>
      <p className="font-medium">{activite ? `Modifier « ${activite.nom} »` : "Nouvelle activité"}</p>
      {state.error && <ErrorMessage message={state.error} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${p}-nom`} label="Nom" error={err("nom")}>
          <Input id={`${p}-nom`} name="nom" defaultValue={v("nom")} required minLength={2} maxLength={100} />
        </Field>
        <Field id={`${p}-categorie`} label="Catégorie" error={err("categorie")}>
          <Input id={`${p}-categorie`} name="categorie" list={`${p}-categories`} defaultValue={v("categorie")} required />
          <datalist id={`${p}-categories`}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field id={`${p}-date`} label="Date" error={err("date")}>
          <Input id={`${p}-date`} name="date" type="date" min={dateMin} max={dateMax} defaultValue={v("date")} required />
        </Field>
        <Field id={`${p}-cout`} label="Coût ($ CA)" error={err("cout")}>
          <Input id={`${p}-cout`} name="cout" inputMode="decimal" placeholder="0.00" defaultValue={v("cout")} />
        </Field>
      </div>
      <Field id={`${p}-description`} label="Description" error={err("description")}>
        <Input id={`${p}-description`} name="description" defaultValue={v("description")} required maxLength={1000} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button type="button" variant="outline" onClick={() => setOuvert(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
