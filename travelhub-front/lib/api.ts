import "server-only";
import { cookies } from "next/headers";
import {ApiError, type Voyage, type Voyageentre, type Page,} from "@/types";


const BASE = process.env.DJANGO_API_URL!;

const MESSAGES: Record<number, string> = 
{
    400: "Données invalides.",
    401: "Session expirée, reconnectez-vous.",
    403: "Vous n'avez pas accès à cette ressource.",
    404: "Ressource introuvable.",
}
export async function apiFetch<T>(path: string, init: RequestInit = {}):
Promise<T>
{
    const token = (await cookies()).get("access_token")?.value;

    let res: Response;
    try
    {
        res = await fetch(`${BASE}${path}`,{
        ...init,
        headers:{
            "Content-Type": "application/json",
            ...(token ?{Authorization:`Bearer ${token}` } : {}),
            ...init.headers,
        },
        cache:"no-store",
        });
    }catch {
     throw new ApiError(0, "server injoignable. Réssayer plus tard.");
    }
    if (res.status=== 204) return undefined as T;
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(res.status, MESSAGES[res.status] ?? "Erreur serveur.", data); 
    return data as T;

}
export const voyageApi = {
  list: () => apiFetch<Page<Voyage>>("/api/v1/voyages/"),
  get: (id: number) => apiFetch<Voyage>(`/api/v1/voyages/${id}/`),
  create: (entre: Voyageentre) =>
    apiFetch<Voyage>("/api/v1/voyages/", { method: "POST", body: JSON.stringify(entre) }),
  update: (id: number, input: Partial<Voyageentre>) =>
    apiFetch<Voyage>(`/api/v1/voyages/${id}/`, { method: "PATCH", body: JSON.stringify(input) }),
  remove: (id: number) => apiFetch<void>(`/api/v1/voyages/${id}/`, { method: "DELETE" }),
};