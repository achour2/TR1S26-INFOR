import { Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { enrichissementApi } from "@/lib/api";
import type { InfosPays } from "@/types";

/**
 * Infos sur le pays, chargées CÔTÉ SERVEUR (SSR) et diffusées en streaming
 * dans un <Suspense> : le reste de la page s'affiche sans attendre l'API externe.
 */
export default async function CountryCard({ destinationId }: { destinationId: string }) {
  let pays: InfosPays | null = null;
  let message: string | null = null;
  let erreur = false;
  try {
    const data = await enrichissementApi.get(destinationId);
    pays = data.country_info;
    message = data.country_error || null;
  } catch (e) {
    erreur = true;
    message = e instanceof Error ? e.message : null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="size-5" aria-hidden />
          Le pays
        </CardTitle>
      </CardHeader>
      <CardContent>
        {pays ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Pays</dt>
            <dd>{pays.name}</dd>
            <dt className="text-muted-foreground">Capitale</dt>
            <dd>{pays.capital ?? "—"}</dd>
            <dt className="text-muted-foreground">Continent</dt>
            <dd>{pays.continent ?? "—"}</dd>
            <dt className="text-muted-foreground">Monnaie</dt>
            <dd>{pays.currency ?? "—"}</dd>
            <dt className="text-muted-foreground">Langues</dt>
            <dd>{pays.languages.length ? pays.languages.join(", ") : "—"}</dd>
          </dl>
        ) : (
          <p role={erreur ? "alert" : undefined} className={`text-sm ${erreur ? "text-destructive" : "text-muted-foreground"}`}>
            {message || "Informations sur le pays indisponibles."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
