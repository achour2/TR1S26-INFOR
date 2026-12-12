import "server-only";
import { cookies } from "next/headers";
import { ApiError, type Enrichissement, type Page, type Voyage, type VoyageInput } from "@/types";

// Adresse de Django, lue côté serveur uniquement (pas de préfixe NEXT_PUBLIC_).
const BASE = process.env.DJANGO_API_URL;

const MESSAGES: Record<number, string> = {
  400: "Certaines données sont invalides.",
  401: "Session expirée, reconnectez-vous.",
  403: "Vous n'avez pas accès à cette ressource.",
  404: "Ressource introuvable.",
};

/** Appelle Django avec le JWT lu dans le cookie httpOnly et transforme les erreurs en ApiError. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!BASE) throw new ApiError(0, "DJANGO_API_URL manquante dans .env.local.");
  const token = (await cookies()).get("access_token")?.value;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
      cache: "no-store", // données propres à l'utilisateur : jamais de cache partagé
    });
  } catch {
    throw new ApiError(0, "Serveur injoignable. Réessayez plus tard.");
  }

  if (res.status === 204) return undefined as T; // DELETE réussi
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, MESSAGES[res.status] ?? "Erreur du serveur.", data);
  }
  return data as T;
}

export interface ListeVoyagesParams {
  search?: string;
  status?: string;
  ordering?: string; // ex. "-date_Debut"
  page?: number;
}

export const voyagesApi = {
  list: (params: ListeVoyagesParams = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => [k, String(v)]),
    ).toString();
    return apiFetch<Page<Voyage>>(`/api/v1/voyages/${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => apiFetch<Voyage>(`/api/v1/voyages/${id}/`),
  create: (input: VoyageInput) =>
    apiFetch<Voyage>("/api/v1/voyages/", { method: "POST", body: JSON.stringify(input) }),
  update: (id: number, input: Partial<VoyageInput>) =>
    apiFetch<Voyage>(`/api/v1/voyages/${id}/`, { method: "PATCH", body: JSON.stringify(input) }),
  remove: (id: number) => apiFetch<void>(`/api/v1/voyages/${id}/`, { method: "DELETE" }),
};

/** Météo (Open-Meteo) + pays (Countries) d'une destination, calculés par Django. */
export const enrichissementApi = {
  get: (destinationId: number | string) =>
    apiFetch<Enrichissement>(`/api/v1/destinations/${destinationId}/enrichissement/`),
};
