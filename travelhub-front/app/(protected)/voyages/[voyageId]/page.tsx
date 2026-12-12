import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Pencil, Users } from "lucide-react";
import { supprimerVoyage } from "@/actions/voyages";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ConfirmDeleteButton from "@/components/common/ConfirmDeleteButton";
import ImageUpload from "@/components/common/ImageUpload";
import DestinationForm from "@/components/destinations/DestinationForm";
import DestinationList from "@/components/destinations/DestinationList";
import StatusBadge from "@/components/voyages/StatusBadge";
import { voyagesApi } from "@/lib/api";
import { getUtilisateurId, redirigerSiNonAutorise } from "@/lib/auth";
import { formatPeriode, nombreDeJours } from "@/lib/format";
import { getVoyageAvecDestinations } from "@/lib/graphql";
import { ApiError } from "@/types";

type Props = { params: Promise<{ voyageId: string }> };

/** Charge le voyage (REST) et ses destinations + activités (GraphQL) en parallèle. */
async function charger(voyageId: number) {
  try {
    return await Promise.all([voyagesApi.get(voyageId), getVoyageAvecDestinations(voyageId)]);
  } catch (e) {
    redirigerSiNonAutorise(e);
    if (e instanceof ApiError && e.status === 404) notFound(); // → not-found.tsx
    throw e; // → error.tsx
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = Number((await params).voyageId);
  try {
    return { title: (await voyagesApi.get(id)).titre };
  } catch {
    return { title: "Voyage" };
  }
}

// Route dynamique [voyageId] — rendu SSR, avec des îlots clients (suppression, image, formulaires).
export default async function VoyagePage({ params }: Props) {
  const voyageId = Number((await params).voyageId);
  if (!Number.isInteger(voyageId) || voyageId < 1) notFound();

  const [[voyage, voyageGql], utilisateurId] = await Promise.all([charger(voyageId), getUtilisateurId()]);
  const destinations = voyageGql?.destinations ?? [];
  const estCreateur = utilisateurId !== null && voyage.createur === utilisateurId;

  return (
    <div className="space-y-8">
      <Link href="/voyages" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        Mes voyages
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold">{voyage.titre}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <StatusBadge statut={voyage.status} />
              <span className="flex items-center gap-1">
                <CalendarDays className="size-4" aria-hidden />
                {formatPeriode(voyage.date_Debut, voyage.date_Fin)} ({nombreDeJours(voyage.date_Debut, voyage.date_Fin)} jours)
              </span>
              <span className="flex items-center gap-1">
                <Users className="size-4" aria-hidden />
                {voyage.participants.length} participant{voyage.participants.length > 1 ? "s" : ""}
              </span>
            </div>
          </div>
          {estCreateur && (
            <div className="flex gap-2">
              <Link href={`/voyages/${voyage.id}/edit`} className={buttonVariants({ variant: "outline" })}>
                <Pencil aria-hidden />
                Modifier
              </Link>
              <ConfirmDeleteButton
                action={supprimerVoyage.bind(null, voyage.id)}
                title={`Supprimer « ${voyage.titre} » ?`}
                description="Le voyage, ses destinations et leurs activités seront définitivement supprimés."
              />
            </div>
          )}
        </div>
        {!estCreateur && (
          <p className="text-sm text-muted-foreground">Vous participez à ce voyage : seul son créateur peut le modifier.</p>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium">Itinéraire</h2>
          </div>
          <DestinationList voyageId={voyage.id} destinations={destinations} />
          {estCreateur && <DestinationForm voyageId={voyage.id} dateMin={voyage.date_Debut} dateMax={voyage.date_Fin} />}
        </section>

        <aside className="space-y-4">
          <Card>
            <div className="relative aspect-[4/3] bg-muted">
              {voyage.image_url ? (
                <Image src={voyage.image_url} alt={`Image du voyage ${voyage.titre}`} fill sizes="320px" className="object-cover" />
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Aucune image</p>
              )}
            </div>
            {estCreateur && (
              <CardContent>
                <ImageUpload voyageId={voyage.id} />
              </CardContent>
            )}
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent className="text-sm whitespace-pre-line">{voyage.description}</CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
