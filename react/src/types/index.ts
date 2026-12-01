type Status = "planifie" | " en_cours" | "termine" | "annule"

export interface voyages {
    id : number;
    titre : string;
    description : string;
    date_Debut : Date;
    date_Fin : Date ;
    status : Status;
}

export interface Destination {
    id : number;
    ville : string;
    pays : string;
    date_Arrive : Date;
    date_Depart : Date ;
    voyages : voyages;
}

export interface Activite {
    id : number;
    nom : string;
    pdescriptionays : string;
    categorie : string;
    date : Date;
    cout : number ;
    destination : Destination;
}
