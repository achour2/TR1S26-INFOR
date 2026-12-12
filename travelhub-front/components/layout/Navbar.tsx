import Link from "next/link";
import { Plane } from "lucide-react";

/**
 * Barre de navigation (Server Component statique : elle ne lit aucune donnée).
 * prefetch={false} sur les pages protégées : sinon, préchargées avant la connexion,
 * le routeur garderait en mémoire la redirection vers /login.
 */
export default function Navbar() {
  return (
    <header className="border-b bg-background">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Plane className="size-5" aria-hidden />
          TravelHub
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/dashboard" prefetch={false} className="hover:underline">
            Tableau de bord
          </Link>
          <Link href="/voyages" prefetch={false} className="hover:underline">
            Mes voyages
          </Link>
        </div>
      </nav>
    </header>
  );
}
