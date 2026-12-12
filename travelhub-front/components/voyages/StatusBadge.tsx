import { Badge } from "@/components/ui/badge";
import { libelleStatut } from "@/lib/format";
import type { StatutVoyage } from "@/types";

const VARIANTES: Record<StatutVoyage, "default" | "secondary" | "outline" | "destructive"> = {
  planifie: "secondary",
  en_cours: "default",
  termine: "outline",
  annule: "destructive",
};

export default function StatusBadge({ statut }: { statut: StatutVoyage }) {
  return <Badge variant={VARIANTES[statut] ?? "outline"}>{libelleStatut(statut)}</Badge>;
}
