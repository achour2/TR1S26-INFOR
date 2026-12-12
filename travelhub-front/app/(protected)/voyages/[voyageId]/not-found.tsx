import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Affiché par notFound() : voyage inexistant, ou qui n'appartient pas à l'utilisateur. */
export default function VoyageIntrouvable() {
  return (
    <div className="space-y-4 py-10 text-center">
      <h1 className="text-2xl font-semibold">Voyage introuvable</h1>
      <p className="text-muted-foreground">Ce voyage n&apos;existe pas, ou vous n&apos;en faites pas partie.</p>
      <Link href="/voyages" className={buttonVariants({ variant: "outline" })}>
        Retour à mes voyages
      </Link>
    </div>
  );
}
