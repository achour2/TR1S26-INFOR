import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { supprimerDestination } from "@/actions/destinations";
import { Skeleton } from "@/components/ui/skeleton";
import ActivityForm from "@/components/activities/ActivityForm";
import ActivityList from "@/components/activities/ActivityList";
import ConfirmDeleteButton from "@/components/common/ConfirmDeleteButton";
import CountryCard from "@/components/destinations/CountryCard";
import DestinationForm from "@/components/destinations/DestinationForm";
import WeatherCard from "@/components/destinations/WeatherCard";
import { getUtilisateurId, redirigerSiNonAutorise } from "@/lib/auth";
import { formatPeriode } from "@/lib/format";
import { getVoyageAvecDestinations } from "@/lib/graphql";

type Props = { params: Promise<{ voyageId: string; destinationId: string }> };

export const metadata: Metadata = { title: "Destination" };

/**
 * Route dynamique imbriquée : /voyages/[voyageId]/destinations/[destinationId].
 * Rendu hybride :
 *  - destination et activités : SSR (une query GraphQL) ;
 *  - infos du pays : SSR en streaming dans un <Suspense> ;
 *  - météo : CSR (Client Component), actualisable sans recharger la page.
 */
export default async function DestinationPage({ params }: Props) {
  const p = await params;
  const voyageId = Number(p.voyageId);
  const destinationId = Number(p.destinationId);
  if (!Number.isInteger(voyageId) || !Number.isInteger(destinationId)) notFound();

  let voyage;
  try {
    voyage = await getVoyageAvecDestinations(voyageId);
  } catch (e) {
    redirigerSiNonAutorise(e);
    throw e;
  }
  const destination = voyage?.destinations.find((d) => Number(d.id) === destinationId);
  if (!voyage || !destination) notFound();

  const estCreateur = voyage.createurId !== null && voyage.createurId === (await getUtilisateurId());

  return (
    <div className="space-y-8">
      <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Link href="/voyages" className="hover:underline">
          Mes voyages
        </Link>
        <span aria-hidden>›</span>
        <Link href={`/voyages/${voyageId}`} className="inline-flex items-center gap-1 hover:underline">
          <ArrowLeft className="size-3.5" aria-hidden />
          {voyage.titre}
        </Link>
        <span aria-hidden>›</span>
        <span>{destination.ville}</span>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold">
            {destination.ville}, {destination.pays}
          </h1>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <CalendarDays className="size-4" aria-hidden />
            {formatPeriode(destination.dateArrive, destination.dateDepart)}
          </p>
        </div>
        {estCreateur && (
          <div className="flex flex-wrap gap-2">
            <DestinationForm voyageId={voyageId} dateMin={voyage.dateDebut} dateMax={voyage.dateFin} destination={destination} />
            <ConfirmDeleteButton
              size="sm"
              action={supprimerDestination.bind(null, voyageId, destinationId)}
              title={`Supprimer ${destination.ville} ?`}
              description="La destination et toutes ses activités seront définitivement supprimées."
            />
          </div>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <h2 className="text-lg font-medium">Activités</h2>
          <ActivityList
            voyageId={voyageId}
            destinationId={destinationId}
            activites={destination.activites}
            dateMin={destination.dateArrive}
            dateMax={destination.dateDepart}
            modifiable={estCreateur}
          />
          {estCreateur && (
            <ActivityForm voyageId={voyageId} destinationId={destinationId} dateMin={destination.dateArrive} dateMax={destination.dateDepart} />
          )}
        </section>

        <aside className="space-y-4">
          <WeatherCard destinationId={destination.id} />
          <Suspense fallback={<Skeleton className="h-48" />}>
            <CountryCard destinationId={destination.id} />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}
