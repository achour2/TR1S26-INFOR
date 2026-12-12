import { Skeleton } from "@/components/ui/skeleton";

/** Affiché automatiquement (Suspense) pendant le chargement de la liste des voyages. */
export default function Loading() {
  return (
    <div className="space-y-6" aria-label="Chargement des voyages">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-8 w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
}
