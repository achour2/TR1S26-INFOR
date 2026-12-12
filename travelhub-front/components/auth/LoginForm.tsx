"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field from "@/components/common/Field";

/** Formulaire de connexion : envoie les identifiants à /api/auth/login, qui pose les cookies httpOnly. */
export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(
    params.get("expired") ? "Votre session a expiré, reconnectez-vous." : null,
  );
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!username || !password) {
      setError("Remplissez les deux champs.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        setError((await res.json()).error ?? "Connexion impossible.");
        return;
      }
      // On ne revient que vers une page interne (évite une redirection ouverte)
      const next = params.get("next");
      // (pas de router.refresh() ici : il annulerait la navigation en cours)
      router.push(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    } catch {
      setError("Serveur injoignable. Réessayez plus tard.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <Field id="username" label="Nom d'utilisateur">
        <Input id="username" name="username" autoComplete="username" />
      </Field>
      <Field id="password" label="Mot de passe">
        <Input id="password" name="password" type="password" autoComplete="current-password" />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
