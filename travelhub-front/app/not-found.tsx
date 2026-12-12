import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Page 404 globale. */
export default function NotFound() {
  return (
    <div className="space-y-4 py-10 text-center">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">Cette page n&apos;existe pas, ou vous n&apos;y avez pas accès.</p>
      <Link href="/voyages" className={buttonVariants({ variant: "outline" })}>
        Retour à mes voyages
      </Link>
    </div>
  );
}
