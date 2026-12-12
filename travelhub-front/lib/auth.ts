import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/types";

/**
 * Lit l'id de l'utilisateur dans le payload du JWT (champ user_id de SimpleJWT).
 * Sert uniquement à l'affichage (masquer « Modifier » à un participant) :
 * la signature n'est pas vérifiée ici, c'est Django qui contrôle les droits.
 */
export async function getUtilisateurId(): Promise<number | null> {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.user_id === "number" ? payload.user_id : Number(payload.user_id) || null;
  } catch {
    return null;
  }
}

/** Dans une page (Server Component) : une erreur 401 renvoie vers le login. */
export function redirigerSiNonAutorise(e: unknown) {
  if (e instanceof ApiError && e.status === 401) redirect("/login?expired=1");
}

/**
 * Dans une Server Action : sur 401, on efface les cookies (permis dans une action)
 * puis on renvoie vers le login avec un message « session expirée ».
 */
export async function deconnecterSiNonAutorise(e: unknown) {
  if (e instanceof ApiError && e.status === 401) {
    const store = await cookies();
    store.delete("access_token");
    store.delete("refresh_token");
    redirect("/login?expired=1");
  }
}

/** Transforme les erreurs DRF { champ: ["msg"], non_field_errors: [...] } en messages affichables. */
export function erreursDrf(details: unknown) {
  const fieldErrors: Record<string, string[]> = {};
  let general: string | undefined;
  if (details && typeof details === "object" && !Array.isArray(details)) {
    for (const [champ, msg] of Object.entries(details as Record<string, unknown>)) {
      const messages = Array.isArray(msg) ? msg.map(String) : [String(msg)];
      if (champ === "non_field_errors" || champ === "detail") general = messages.join(" ");
      else fieldErrors[champ] = messages;
    }
  }
  return { fieldErrors, general };
}
