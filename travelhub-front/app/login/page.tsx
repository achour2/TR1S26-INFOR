import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Connexion" };

// Page statique (SSG) ; seul le formulaire est un Client Component.
// <Suspense> est requis car LoginForm lit les paramètres d'URL (useSearchParams).
export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm py-6">
      <Card>
        <CardHeader>
          <CardTitle>Connexion</CardTitle>
          <CardDescription>Utilisez votre compte TravelHub.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
