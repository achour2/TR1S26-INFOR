import { z } from "zod";

// Validation côté front. Elle reprend les règles des modèles et serializers Django
// pour répondre vite à l'utilisateur ; Django revalide de toute façon.

const date = (message: string) => z.iso.date({ error: message });

export const voyageSchema = z
  .object({
    titre: z
      .string()
      .trim()
      .min(3, { error: "Au moins 3 caractères." })
      .max(100, { error: "100 caractères maximum." }),
    description: z
      .string()
      .trim()
      .min(1, { error: "La description est obligatoire." })
      .max(1000, { error: "1000 caractères maximum." }),
    date_Debut: date("Date de début invalide."),
    date_Fin: date("Date de fin invalide."),
    status: z.enum(["planifie", "en_cours", "termine", "annule"], { error: "Statut invalide." }),
  })
  .refine((v) => v.date_Fin >= v.date_Debut, {
    error: "La date de fin doit être égale ou postérieure au début.",
    path: ["date_Fin"],
  });

export const destinationSchema = z
  .object({
    ville: z.string().trim().min(1, { error: "La ville est obligatoire." }).max(100, { error: "100 caractères maximum." }),
    pays: z.string().trim().min(1, { error: "Le pays est obligatoire." }).max(500, { error: "500 caractères maximum." }),
    dateArrive: date("Date d'arrivée invalide."),
    dateDepart: date("Date de départ invalide."),
  })
  .refine((v) => v.dateDepart >= v.dateArrive, {
    error: "Le départ doit être égal ou postérieur à l'arrivée.",
    path: ["dateDepart"],
  });

export const activiteSchema = z.object({
  nom: z.string().trim().min(2, { error: "Au moins 2 caractères." }).max(100, { error: "100 caractères maximum." }),
  categorie: z.string().trim().min(1, { error: "La catégorie est obligatoire." }).max(1000),
  date: date("Date invalide."),
  // Obligatoire : le modèle Django (Activite.description) n'accepte pas de valeur vide
  description: z.string().trim().min(1, { error: "La description est obligatoire." }).max(1000, { error: "1000 caractères maximum." }),
  cout: z
    .string()
    .trim()
    .default("0")
    .transform((v) => (v === "" ? "0" : v.replace(",", ".")))
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), { error: "Montant positif, 2 décimales au plus." }),
});

/** Vérifie qu'une plage de dates [debut, fin] reste dans [min, max] (format AAAA-MM-JJ). */
export function dansLaPeriode(debut: string, fin: string, min: string, max: string) {
  return debut >= min && fin <= max;
}

export type VoyageFormValues = z.infer<typeof voyageSchema>;
export type DestinationFormValues = z.infer<typeof destinationSchema>;
export type ActiviteFormValues = z.infer<typeof activiteSchema>;
