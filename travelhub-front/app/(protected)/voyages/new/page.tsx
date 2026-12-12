import type { Metadata } from "next";
import VoyageForm from "@/components/voyages/VoyageForm";

export const metadata: Metadata = { title: "Nouveau voyage" };

// Page serveur ; le formulaire (validation, état) est un Client Component.
export default function NouveauVoyagePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Nouveau voyage</h1>
      <VoyageForm />
    </div>
  );
}
