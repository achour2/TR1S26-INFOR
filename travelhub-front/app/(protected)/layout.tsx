import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Layout des pages protégées (/dashboard, /voyages…).
 * Le dossier (protected) entre parenthèses est un groupe de routes : il n'apparaît pas dans l'URL.
 * La protection elle-même est faite par proxy.ts, avant le rendu.
 */
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        {/* Formulaire HTML simple : fonctionne même sans JavaScript */}
        <form action="/api/auth/logout" method="post">
          <Button type="submit" variant="ghost" size="sm">
            <LogOut aria-hidden />
            Se déconnecter
          </Button>
        </form>
      </div>
      {children}
    </div>
  );
}
