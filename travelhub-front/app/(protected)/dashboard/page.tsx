import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import VoyageCard from "@/components/voyages/VoyageCard";
import { voyagesApi } from "@/lib/api";
import { redirigerSiNonAutorise } from "@/lib/auth";
import { STATUTS, type Voyage } from "@/types";

export const metadata: Metadata = { title: "Tableau de bord" };

// Rendu SSR dynamique : les données dépendent de l'utilisateur (JWT lu dans le cookie, côté serveur).
// Les deux blocs sont dans des <Suspense> : chacun s'affiche dès que ses données arrivent (streaming).
export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <Link href="/voyages/new" className={buttonVariants()}>
          <Plus aria-hidden />
          Nouveau voyage
        </Link>
      </div>

      <Suspense fallback={<StatsSkeleton />}>
        <Statistiques />
      </Suspense>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Prochains voyages</h2>
        <Suspense fallback={<StatsSkeleton />}>
          <ProchainsVoyages />
        </Suspense>
      </section>
    </div>
  );
}

/** Nombre de voyages par statut : 5 requêtes REST lancées en parallèle (count de la pagination DRF). */
async function Statistiques() {
  let cartes: { label: string; count: number }[] = [];
  let erreur: string | null = null;
  try {
    const [total, ...parStatut] = await Promise.all([
      voyagesApi.list(),
      ...STATUTS.map((s) => voyagesApi.list({ status: s.value })),
    ]);
    cartes = [{ label: "Total", count: total.count }, ...STATUTS.map((s, i) => ({ label: s.label, count: parStatut[i].count }))];
  } catch (e) {
    redirigerSiNonAutorise(e);
    erreur = e instanceof Error ? e.message : "Statistiques indisponibles.";
  }

  if (erreur) return <ErrorMessage message={erreur} />;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {cartes.map((c) => (
        <Card key={c.label} size="sm">
          <CardHeader>
            <CardTitle className="text-sm font-normal text-muted-foreground">{c.label}</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{c.count}</CardContent>
        </Card>
      ))}
    </div>
  );
}

async function ProchainsVoyages() {
  let voyages: Voyage[] = [];
  let erreur: string | null = null;
  try {
    voyages = (await voyagesApi.list({ status: "planifie", ordering: "date_Debut" })).results.slice(0, 3);
  } catch (e) {
    redirigerSiNonAutorise(e);
    erreur = e instanceof Error ? e.message : "Voyages indisponibles.";
  }

  if (erreur) return <ErrorMessage message={erreur} />;
  if (voyages.length === 0) {
    return <EmptyState title="Aucun voyage planifié." actionLabel="Planifier un voyage" actionHref="/voyages/new" />;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {voyages.map((v) => (
        <VoyageCard key={v.id} voyage={v} />
      ))}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-24" />
      ))}
    </div>
  );
}
