"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { STATUTS } from "@/types";

/**
 * Recherche et filtre de la liste des voyages.
 * Client Component : il met à jour l'URL (?search=…&status=…) pendant la saisie ;
 * la page serveur relit ces paramètres et refait la requête REST.
 */
export default function VoyageFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [pending, startTransition] = useTransition();

  function mettreAJour(cle: string, valeur: string) {
    const next = new URLSearchParams(params.toString());
    if (valeur) next.set(cle, valeur);
    else next.delete(cle);
    next.delete("page"); // un nouveau filtre repart de la page 1
    startTransition(() => router.replace(`${pathname}?${next.toString()}`));
  }

  // Attend 300 ms après la dernière frappe avant de relancer la recherche
  useEffect(() => {
    if (search === (params.get("search") ?? "")) return;
    const t = setTimeout(() => mettreAJour("search", search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row" aria-busy={pending}>
      <label className="relative flex-1">
        <span className="sr-only">Rechercher un voyage</span>
        <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par titre ou description…"
          className="pl-8"
        />
      </label>
      <label>
        <span className="sr-only">Filtrer par statut</span>
        <select
          defaultValue={params.get("status") ?? ""}
          onChange={(e) => mettreAJour("status", e.target.value)}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm sm:w-44"
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
