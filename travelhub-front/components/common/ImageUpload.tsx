"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

/**
 * Choix et envoi de l'image d'un voyage.
 * Le fichier part vers /api/upload (route serveur) : la clé Supabase ne quitte jamais le serveur.
 */
export default function ImageUpload({ voyageId }: { voyageId: number }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setError(null);
    if (f && !TYPES.includes(f.type)) return setError("Formats acceptés : JPG, PNG, WebP.");
    if (f && f.size > MAX_SIZE) return setError("Image trop lourde (5 Mo maximum).");
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function envoyer() {
    if (!file) return;
    setPending(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    body.append("voyageId", String(voyageId));
    try {
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Échec de l'envoi.");
      toast.success("Image enregistrée.");
      setFile(null);
      setPreview(null);
      router.refresh(); // recharge la page serveur pour afficher la nouvelle image
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'envoi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="image">Image du voyage</Label>
      <Input id="image" type="file" accept={TYPES.join(",")} onChange={choisir} />
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:), pas d'optimisation possible
        <img src={preview} alt="Aperçu de l'image choisie" className="h-32 w-full rounded-lg object-cover" />
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="button" variant="outline" onClick={envoyer} disabled={!file || pending}>
        <ImageUp aria-hidden />
        {pending ? "Envoi…" : "Envoyer l'image"}
      </Button>
    </div>
  );
}
