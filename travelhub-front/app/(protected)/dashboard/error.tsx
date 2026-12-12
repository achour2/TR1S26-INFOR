"use client";

import ErrorMessage from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorMessage message={error.message || "Le tableau de bord est indisponible."}>
      <Button variant="outline" size="sm" onClick={reset}>
        Réessayer
      </Button>
    </ErrorMessage>
  );
}
