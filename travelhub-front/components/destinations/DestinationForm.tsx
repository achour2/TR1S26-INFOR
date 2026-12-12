"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { enregistrerDestination } from "@/actions/destinations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/common/Field";
import ErrorMessage from "@/components/common/ErrorMessage";
import type { Destination, FormState } from "@/types";

type Props = {
  voyageId: number;
  /** Bornes du voyage : les dates de la destination doivent rester dedans. */
  dateMin: string;
  dateMax: string;
  destination?: Destination; // présent = modification
};

/** Ajout ou modification d'une destination (mutation GraphQL via Server Action). */
export default function DestinationForm({ voyageId, dateMin, dateMax, destination }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await enregistrerDestination(voyageId, destination ? Number(destination.id) : null, prev, formData);
    if (result.ok) {
      // succès : notification et fermeture du formulaire (appelé dans la transition du formulaire)
      toast.success(destination ? "Destination modifiée." : "Destination ajoutée.");
      setOuvert(false);
    }
    return result;
  }, {} as FormState);

  if (!ouvert) {
    return (
      <Button variant={destination ? "outline" : "default"} size={destination ? "sm" : "default"} onClick={() => setOuvert(true)}>
        {destination ? <Pencil aria-hidden /> : <Plus aria-hidden />}
        {destination ? "Modifier" : "Ajouter une destination"}
      </Button>
    );
  }

  const v = (champ: keyof Destination) => state.values?.[champ] ?? (destination ? String(destination[champ]) : "");
  const err = (champ: string) => state.fieldErrors?.[champ]?.[0];
  const prefixe = destination ? `dest-${destination.id}` : "dest-new";

  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4" key={JSON.stringify(state.values ?? {})}>
      <p className="font-medium">{destination ? `Modifier ${destination.ville}` : "Nouvelle destination"}</p>
      {state.error && <ErrorMessage message={state.error} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${prefixe}-ville`} label="Ville" error={err("ville")}>
          <Input id={`${prefixe}-ville`} name="ville" defaultValue={v("ville")} required maxLength={100} />
        </Field>
        <Field id={`${prefixe}-pays`} label="Pays" error={err("pays")}>
          <Input id={`${prefixe}-pays`} name="pays" defaultValue={v("pays")} required maxLength={500} />
        </Field>
        <Field id={`${prefixe}-arrivee`} label="Arrivée" error={err("dateArrive")}>
          <Input id={`${prefixe}-arrivee`} name="dateArrive" type="date" min={dateMin} max={dateMax} defaultValue={v("dateArrive")} required />
        </Field>
        <Field id={`${prefixe}-depart`} label="Départ" error={err("dateDepart")}>
          <Input id={`${prefixe}-depart`} name="dateDepart" type="date" min={dateMin} max={dateMax} defaultValue={v("dateDepart")} required />
        </Field>
      </div>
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
