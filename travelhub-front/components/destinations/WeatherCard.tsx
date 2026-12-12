"use client";

import { useEffect, useState } from "react";
import { CloudSun, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import type { Enrichissement, Meteo } from "@/types";

/**
 * Météo d'une destination, chargée CÔTÉ CLIENT (CSR) après l'affichage de la page.
 * La météo change souvent : on la charge à la demande et on peut l'actualiser sans recharger la page.
 */
export default function WeatherCard({ destinationId }: { destinationId: string }) {
  const [meteo, setMeteo] = useState<Meteo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0); // incrémenté par « Actualiser »

  // Chargement côté client, après l'affichage de la page
  useEffect(() => {
    let annule = false; // ignore une réponse arrivée après le démontage ou un nouvel appel
    (async () => {
      try {
        const res = await fetch(`/api/destinations/${destinationId}/enrichissement`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Météo indisponible.");
        if (!annule) setMeteo((data as Enrichissement).weather);
      } catch (e) {
        if (!annule) setError(e instanceof Error ? e.message : "Météo indisponible.");
      } finally {
        if (!annule) setLoading(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, [destinationId, version]);

  function actualiser() {
    setLoading(true);
    setError(null);
    setVersion((v) => v + 1);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <CloudSun className="size-5" aria-hidden />
          Météo pendant le séjour
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={actualiser} disabled={loading} aria-label="Actualiser la météo">
          <RefreshCw className={loading ? "animate-spin" : ""} aria-hidden />
          Actualiser
        </Button>
      </CardHeader>
      <CardContent>
        {loading && !meteo ? (
          <div className="space-y-2" aria-label="Chargement de la météo">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : !meteo || meteo.status !== "ok" || meteo.days.length === 0 ? (
          // Django renvoie « unavailable » quand le séjour est hors de la fenêtre des prévisions
          <p className="text-sm text-muted-foreground">{meteo?.message || "Aucune donnée météo."}</p>
        ) : (
          <ul className="divide-y text-sm">
            {meteo.days.map((j) => (
              <li key={j.date} className="flex flex-wrap justify-between gap-2 py-1.5">
                <span className="font-medium">{formatDate(j.date)}</span>
                <span>{j.condition}</span>
                <span>
                  {j.temperature_min ?? "?"} / {j.temperature_max ?? "?"} {meteo.temperature_unit ?? "°C"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
