import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ImageOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge from "@/components/voyages/StatusBadge";
import { formatPeriode } from "@/lib/format";
import type { Voyage } from "@/types";

/** Carte d'un voyage dans la liste (Server Component réutilisable, données reçues en props). */
export default function VoyageCard({ voyage }: { voyage: Voyage }) {
  return (
    <Link href={`/voyages/${voyage.id}`} className="group block rounded-xl focus-visible:outline-2">
      <Card className="h-full overflow-hidden transition-shadow group-hover:shadow-md">
        <div className="relative aspect-[16/9] bg-muted">
          {voyage.image_url ? (
            <Image src={voyage.image_url} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-6" aria-hidden />
            </div>
          )}
        </div>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2">{voyage.titre}</CardTitle>
            <StatusBadge statut={voyage.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-4" aria-hidden />
            {formatPeriode(voyage.date_Debut, voyage.date_Fin)}
          </p>
          <p className="line-clamp-2">{voyage.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
