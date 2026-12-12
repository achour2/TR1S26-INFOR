"use client"; // un error boundary est obligatoirement un Client Component

import ErrorMessage from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";

/** Affiché quand une page de /voyages lève une erreur inattendue (serveur injoignable, 500…). */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Impossible de charger cette page</h1>
      <ErrorMessage message={error.message || "Une erreur inattendue est survenue."}>
        <Button variant="outline" size="sm" onClick={reset}>
          Réessayer
        </Button>
      </ErrorMessage>
    </div>
  );
}
