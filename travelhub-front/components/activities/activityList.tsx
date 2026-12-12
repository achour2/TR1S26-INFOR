import { supprimerActivite } from "@/actions/destinations";
import ActivityForm from "@/components/activities/ActivityForm";
import ConfirmDeleteButton from "@/components/common/ConfirmDeleteButton";
import EmptyState from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { formatCout, formatDate } from "@/lib/format";
import type { Activite } from "@/types";

type Props = {
  voyageId: number;
  destinationId: number;
  activites: Activite[];
  dateMin: string;
  dateMax: string;
  modifiable: boolean; // seul le créateur du voyage peut modifier
};

/** Liste des activités d'une destination, avec modification et suppression. */
export default function ActivityList({ voyageId, destinationId, activites, dateMin, dateMax, modifiable }: Props) {
  if (activites.length === 0) {
    return <EmptyState title="Aucune activité prévue ici." description={modifiable ? "Ajoutez une visite, un repas ou un transport." : undefined} />;
  }

  const total = activites.reduce((somme, a) => somme + Number(a.cout || 0), 0);

  return (
    <div className="space-y-3">
      <ul className="divide-y rounded-xl border">
        {activites.map((a) => (
          <li key={a.id} className="space-y-2 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{a.nom}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(a.date)} · {formatCout(a.cout)}
                </p>
              </div>
              <Badge variant="secondary">{a.categorie}</Badge>
            </div>
            {a.description && <p className="text-sm">{a.description}</p>}
            {modifiable && (
              <div className="flex flex-wrap gap-2">
                <ActivityForm voyageId={voyageId} destinationId={destinationId} dateMin={dateMin} dateMax={dateMax} activite={a} />
                <ConfirmDeleteButton
                  size="sm"
                  action={supprimerActivite.bind(null, voyageId, destinationId, Number(a.id))}
                  title={`Supprimer « ${a.nom} » ?`}
                  description="Cette activité sera définitivement supprimée."
                />
              </div>
            )}
          </li>
        ))}
      </ul>
      <p className="text-right text-sm">
        Coût total des activités : <span className="font-medium">{formatCout(total)}</span>
      </p>
    </div>
  );
}
