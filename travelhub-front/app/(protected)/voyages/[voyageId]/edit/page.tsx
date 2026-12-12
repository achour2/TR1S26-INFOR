import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VoyageForm from "@/components/voyages/VoyageForm";
import { voyagesApi } from "@/lib/api";
import { getUtilisateurId, redirigerSiNonAutorise } from "@/lib/auth";
import { ApiError } from "@/types";

export const metadata: Metadata = { title: "Modifier le voyage" };

// Le voyage est chargé côté serveur (SSR) pour pré-remplir le formulaire client.
export default async function ModifierVoyagePage({ params }: { params: Promise<{ voyageId: string }> }) {
  const voyageId = Number((await params).voyageId);
  if (!Number.isInteger(voyageId) || voyageId < 1) notFound();

  let voyage;
  try {
    voyage = await voyagesApi.get(voyageId);
  } catch (e) {
    redirigerSiNonAutorise(e);
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  // Un participant peut voir le voyage, mais pas le modifier
  if (voyage.createur !== (await getUtilisateurId())) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Modifier « {voyage.titre} »</h1>
      <VoyageForm voyage={voyage} />
    </div>
  );
}
