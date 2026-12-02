
export type voyageStatus =  "todo" | "doing" | "done";

export interface Page<T> {
  count: number;            // nombre total d'éléments, toutes pages confondues
  next: string | null;      // adresse de la page suivante, ou null si c'est la dernière
  previous: string | null;  // adresse de la page précédente, ou null si c'est la première
  results: T[];             // les éléments de CETTE page
}
export interface Voyage {
    id:number;
    titre: string;
    description: string;
    date_Debut: string;
    date_Fin: string; 
    status: voyageStatus;
    image_url?:string;
    destinations?: Destination[];
    createur: string;

}

export interface  Destination {
    id: string;
    ville: string;
    pays: string;
    date_Arrive: string;
    date_Depart: string;
    voyage: Voyage;
    acttivite: Activite[];
}

export interface Activite {
    id: string;
    nom: string;
    description: string;
    categorie:string;
    date: string;
    cout:number;
    destination: Destination[];
}
export type Voyageentre = Omit<Voyage, "id"| "destination">;

export interface Weather { temperature: number; windspeed: number; }
export interface CountryInfo { name: string; capital: string; currency: string; emoji: string; }

export class ApiError extends Error 
{ constructor
    (public status: number, message: string, public details?: unknown) 
    { super(message)}};