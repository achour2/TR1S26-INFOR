import "server-only";
import { cookies } from "next/headers";
import { ApiError, type Destination, type VoyageGraphQL } from "@/types";

/** Envoie une query ou une mutation GraphQL à Django, avec le JWT du cookie httpOnly. */
export async function gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const base = process.env.DJANGO_API_URL;
  if (!base) throw new ApiError(0, "DJANGO_API_URL manquante dans .env.local.");
  const token = (await cookies()).get("access_token")?.value;

  let res: Response;
  try {
    res = await fetch(`${base}/graphql/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Serveur injoignable. Réessayez plus tard.");
  }

  const json = await res.json().catch(() => null);
  // JWTGraphQLView répond 401 sans token valide
  if (res.status === 401) throw new ApiError(401, "Session expirée, reconnectez-vous.", json);
  if (!res.ok) throw new ApiError(res.status, "Erreur du serveur GraphQL.", json);
  // GraphQL répond 200 même en cas d'erreur métier : il faut lire json.errors
  if (json?.errors?.length) {
    throw new ApiError(400, json.errors[0]?.message ?? "Erreur GraphQL.", json.errors);
  }
  return json.data as T;
}

// ---------- Queries ----------

const CHAMPS_ACTIVITE = "id nom description categorie date cout destinationId";
const CHAMPS_DESTINATION = `id ville pays dateArrive dateDepart voyageId activites { ${CHAMPS_ACTIVITE} }`;

export const VOYAGE_DESTINATIONS = /* GraphQL */ `
  query VoyageDestinations($id: Int!) {
    voyage(id: $id) {
      id titre dateDebut dateFin createurId
      destinations { ${CHAMPS_DESTINATION} }
    }
  }`;

export const DESTINATION_DETAIL = /* GraphQL */ `
  query DestinationDetail($id: Int!) {
    destination(id: $id) { ${CHAMPS_DESTINATION} }
  }`;

// ---------- Mutations ----------

export const CREER_DESTINATION = /* GraphQL */ `
  mutation CreerDestination($voyageId: Int!, $ville: String!, $pays: String!, $dateArrive: Date!, $dateDepart: Date!) {
    createDestination(voyageId: $voyageId, ville: $ville, pays: $pays, dateArrive: $dateArrive, dateDepart: $dateDepart) {
      destination { id }
    }
  }`;

export const MODIFIER_DESTINATION = /* GraphQL */ `
  mutation ModifierDestination($id: Int!, $ville: String, $pays: String, $dateArrive: Date, $dateDepart: Date) {
    updateDestination(id: $id, ville: $ville, pays: $pays, dateArrive: $dateArrive, dateDepart: $dateDepart) {
      destination { id }
    }
  }`;

export const SUPPRIMER_DESTINATION = /* GraphQL */ `
  mutation SupprimerDestination($id: Int!) {
    deleteDestination(id: $id) { success }
  }`;

export const CREER_ACTIVITE = /* GraphQL */ `
  mutation CreerActivite($destinationId: Int!, $nom: String!, $categorie: String!, $date: Date!, $description: String, $cout: Decimal) {
    createActivite(destinationId: $destinationId, nom: $nom, categorie: $categorie, date: $date, description: $description, cout: $cout) {
      activite { id }
    }
  }`;

export const MODIFIER_ACTIVITE = /* GraphQL */ `
  mutation ModifierActivite($id: Int!, $nom: String, $categorie: String, $date: Date, $description: String, $cout: Decimal) {
    updateActivite(id: $id, nom: $nom, categorie: $categorie, date: $date, description: $description, cout: $cout) {
      activite { id }
    }
  }`;

export const SUPPRIMER_ACTIVITE = /* GraphQL */ `
  mutation SupprimerActivite($id: Int!) {
    deleteActivite(id: $id) { success }
  }`;

// ---------- Fonctions de lecture typées ----------

export async function getVoyageAvecDestinations(id: number) {
  const data = await gql<{ voyage: VoyageGraphQL | null }>(VOYAGE_DESTINATIONS, { id });
  return data.voyage;
}

export async function getDestination(id: number) {
  const data = await gql<{ destination: Destination | null }>(DESTINATION_DETAIL, { id });
  return data.destination;
}
