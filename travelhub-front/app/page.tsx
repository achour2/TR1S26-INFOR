import Link from "next/link";
import { CloudSun, Map, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

// Page d'accueil publique : aucun appel API, aucun cookie lu.
// Next.js la génère une seule fois au build (rendu statique, SSG).

const POINTS = [
  {
    icon: Map,
    titre: "Planification intelligente",
    texte: "Centralisez vos destinations, trajets et activités pour un voyage parfaitement organisé."
  },
  {
    icon: CloudSun,
    titre: "Tout ce qu'il faut savoir",
    texte: "Météo, informations locales et conseils utiles disponibles en quelques clics."
  },
  {
    icon: ShieldCheck,
    titre: "Protection de vos données",
    texte: "Une connexion sécurisée garantit la confidentialité de tous vos itinéraires."
  },
];

export default function Home() {
  return (
    <div className="space-y-10 py-6">
      <section className="space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight">Planifiez vos voyages, étape par étape.</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          TravelHub regroupe vos voyages, leurs destinations et les activités prévues, avec la météo et les infos du
          pays à chaque étape.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" prefetch={false} className={buttonVariants({ size: "lg" })}>
            Accéder à mes voyages
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Se connecter
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {POINTS.map(({ icon: Icone, titre, texte }) => (
          <div key={titre} className="rounded-xl border bg-background p-5">
            <Icone className="mb-3 size-6" aria-hidden />
            <h2 className="font-medium">{titre}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{texte}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
