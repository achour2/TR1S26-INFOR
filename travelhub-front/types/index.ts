// Types TravelHub, calqués sur le back-end Django du TP1.
// - API REST (DRF) : noms Python tels quels (date_Debut, date_Fin…).
// - API GraphQL (Graphene) : noms convertis en camelCase (dateArrive, voyageId…).

// ---------- Voyages : API REST /api/v1/voyages/ ----------

export type StatutVoyage = "planifie" | "en_cours" | "termine" | "annule";

export const STATUTS: { value: StatutVoyage; label: string }[] = [
  { value: "planifie", label: "Planifié" },
  { value: "en_cours", label: "En cours" },
  { value: "termine", label: "Terminé" },
  { value: "annule", label: "Annulé" },
];

export interface Voyage {
  id: number;
  titre: string;
  description: string;
  date_Debut: string; // "AAAA-MM-JJ"
  date_Fin: string;
  status: StatutVoyage;
  createur: number | null; // id du créateur (lecture seule)
  participants: number[]; // ids des participants (lecture seule)
  image_url: string | null; // image stockée dans Supabase
}

/** Champs envoyés par le front pour créer ou modifier un voyage. */
export type VoyageInput = Pick<Voyage, "titre" | "description" | "date_Debut" | "date_Fin" | "status"> & {
  image_url?: string | null;
};

/** Réponse paginée de Django REST Framework (20 éléments par page). */
export interface Page<T> {
  count: number; // nombre total d'éléments, toutes pages confondues
  next: string | null; // adresse de la page suivante, ou null
  previous: string | null; // adresse de la page précédente, ou null
  results: T[]; // les éléments de CETTE page
}

// ---------- Destinations et activités : API GraphQL /graphql/ ----------

export interface Activite {
  id: string; // GraphQL renvoie les ID en chaîne
  nom: string;
  description: string;
  categorie: string;
  date: string;
  cout: string; // Decimal → chaîne ("12.50")
  destinationId: number;
}

export interface Destination {
  id: string;
  ville: string;
  pays: string;
  dateArrive: string;
  dateDepart: string;
  voyageId: number;
  activites: Activite[];
}

/** Voyage tel que renvoyé par GraphQL, avec ses destinations imbriquées. */
export interface VoyageGraphQL {
  id: string;
  titre: string;
  dateDebut: string;
  dateFin: string;
  createurId: number | null;
  destinations: Destination[];
}

// ---------- Infos enrichies : REST /api/v1/destinations/<id>/enrichissement/ ----------

export interface JourMeteo {
  date: string;
  condition: string;
  temperature_max: number | null;
  temperature_min: number | null;
  precipitation: number | null;
  wind_speed: number | null;
}

export interface Meteo {
  status: "ok" | "unavailable" | "error";
  message: string;
  days: JourMeteo[];
  temperature_unit?: string;
  precipitation_unit?: string;
  wind_unit?: string;
}

export interface InfosPays {
  name: string;
  capital: string | null;
  continent: string | null;
  currency: string | null;
  languages: string[];
}

export interface Enrichissement {
  coordinates: {
    latitude: number;
    longitude: number;
    country_code: string;
    timezone: string | null;
    locality: string;
  } | null;
  weather: Meteo;
  country_info: InfosPays | null;
  country_error: string;
  location_error: string;
}

// ---------- Formulaires (Server Actions + useActionState) ----------

export type FormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>; // pour réafficher la saisie après une erreur
};

// ---------- Erreurs ----------

export class ApiError extends Error {
  constructor(
    public status: number, // 0 = serveur injoignable
    message: string,
    public details?: unknown, // corps de la réponse (ex. erreurs de champ DRF)
  ) {
    super(message);
    this.name = "ApiError";
  }
}
