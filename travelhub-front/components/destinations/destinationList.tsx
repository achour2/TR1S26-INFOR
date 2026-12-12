import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/common/EmptyState";
import { formatPeriode } from "@/lib/format";
import type { Destination } from "@/types";

/** Liste des destinations d'un voyage, avec le nombre d'activités de chacune (relation 1:N). */
export default function DestinationList({ voyageId, destinations }: { voyageId: number; destinations: Destination[] }) {
  if (destinations.length === 0) {
    return <EmptyState title="Aucune destination pour ce voyage." description="Ajoutez la première ville de votre itinéraire." />;
  }

  return (
    <ol className="grid gap-3">
      {destinations.map((d, i) => (
        <li key={d.id}>
          <Link href={`/voyages/${voyageId}/destinations/${d.id}`} className="group block rounded-xl focus-visible:outline-2">
            <Card className="transition-shadow group-hover:shadow-md">
              <CardContent className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-medium">
                    <MapPin className="size-4" aria-hidden />
                    {d.ville}, {d.pays}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatPeriode(d.dateArrive, d.dateDepart)} · {d.activites.length} activité{d.activites.length > 1 ? "s" : ""}
                  </p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ol>
  );
}
