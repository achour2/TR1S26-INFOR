import { STATUTS, type StatutVoyage } from "@/types";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** "2027-03-01" → "1 mars 2027", sans passer par Date (pas de décalage de fuseau horaire). */
export function formatDate(iso: string): string {
  const [a, m, j] = iso.split("-").map(Number);
  if (!a || !m || !j) return iso;
  return `${j} ${MOIS[m - 1]} ${a}`;
}

export function formatPeriode(debut: string, fin: string): string {
  return debut === fin ? formatDate(debut) : `${formatDate(debut)} → ${formatDate(fin)}`;
}

/** Nombre de jours inclusifs entre deux dates AAAA-MM-JJ. */
export function nombreDeJours(debut: string, fin: string): number {
  const ms = Date.parse(`${fin}T00:00:00Z`) - Date.parse(`${debut}T00:00:00Z`);
  return Math.round(ms / 86_400_000) + 1;
}

export function libelleStatut(statut: StatutVoyage): string {
  return STATUTS.find((s) => s.value === statut)?.label ?? statut;
}

export function formatCout(cout: string | number): string {
  const n = typeof cout === "number" ? cout : Number(cout);
  return Number.isFinite(n)
    ? n.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })
    : String(cout);
}
