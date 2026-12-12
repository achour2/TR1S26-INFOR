import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import EmptyState from "@/components/common/EmptyState";
import VoyageCard from "@/components/voyages/VoyageCard";
import VoyageFilters from "@/components/voyages/VoyageFilters";
import { voyagesApi } from "@/lib/api";
import { redirigerSiNonAutorise } from "@/lib/auth";

export const metadata: Metadata = { title: "Mes voyages" };

type SearchParams = Promise<{ search?: string; status?: string; page?: string }>;

// Rendu hybride : la liste est rendue côté serveur (SSR, API REST),
// la barre de recherche est un Client Component qui met l'URL à jour pendant la saisie.
export default async function VoyagesPage({ searchParams }: { searchParams: SearchParams }) {
  const { search = "", status = "", page = "1" } = await searchParams;
  const numeroPage = Math.max(1, Number(page) || 1);

  let liste;
  try {
    liste = await voyagesApi.list({ search, status, page: numeroPage, ordering: "date_Debut" });
  } catch (e) {
    redirigerSiNonAutorise(e);
    throw e; // → error.tsx
  }

  const filtre = Boolean(search || status);
  const lien = (n: number) => `/voyages?${new URLSearchParams({ ...(search && { search }), ...(status && { status }), page: String(n) })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Mes voyages</h1>
          <p className="text-sm text-muted-foreground">
            {liste.count} voyage{liste.count > 1 ? "s" : ""}
            {filtre ? " trouvé" + (liste.count > 1 ? "s" : "") : ""}
          </p>
        </div>
        <Link href="/voyages/new" className={buttonVariants()}>
          <Plus aria-hidden />
          Nouveau voyage
        </Link>
      </div>

      <Suspense>
        <VoyageFilters />
      </Suspense>

      {liste.results.length === 0 ? (
        filtre ? (
          <EmptyState title="Aucun voyage ne correspond à votre recherche." description="Essayez un autre mot ou un autre statut." />
        ) : (
          <EmptyState title="Aucun voyage pour l'instant." actionLabel="Créer mon premier voyage" actionHref="/voyages/new" />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liste.results.map((v) => (
            <VoyageCard key={v.id} voyage={v} />
          ))}
        </div>
      )}

      {(liste.previous || liste.next) && (
        <nav className="flex justify-between" aria-label="Pagination">
          {liste.previous ? (
            <Link href={lien(numeroPage - 1)} className={buttonVariants({ variant: "outline" })}>
              ← Page précédente
            </Link>
          ) : (
            <span />
          )}
          {liste.next && (
            <Link href={lien(numeroPage + 1)} className={buttonVariants({ variant: "outline" })}>
              Page suivante →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
