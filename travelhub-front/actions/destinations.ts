"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  gql,
  CREER_ACTIVITE,
  CREER_DESTINATION,
  MODIFIER_ACTIVITE,
  MODIFIER_DESTINATION,
  SUPPRIMER_ACTIVITE,
  SUPPRIMER_DESTINATION,
} from "@/lib/graphql";
import { deconnecterSiNonAutorise } from "@/lib/auth";
import { activiteSchema, destinationSchema } from "@/lib/validation";
import { ApiError, type FormState } from "@/types";

// Destinations et activités passent par l'API GraphQL (mutations avec variables).

function lireChamps(formData: FormData, champs: readonly string[]) {
  return Object.fromEntries(champs.map((c) => [c, String(formData.get(c) ?? "")]));
}

async function executer(mutation: string, variables: Record<string, unknown>, values?: Record<string, string>): Promise<FormState | null> {
  try {
    await gql(mutation, variables);
    return null; // succès
  } catch (e) {
    await deconnecterSiNonAutorise(e);
    // Les erreurs métier de Django (dates hors du voyage, accès refusé…) arrivent en message GraphQL
    return { error: e instanceof ApiError ? e.message : "Erreur réseau.", values };
  }
}

// ---------- Destinations ----------

const CHAMPS_DESTINATION = ["ville", "pays", "dateArrive", "dateDepart"] as const;

/** Crée (destinationId = null) ou modifie une destination du voyage voyageId. */
export async function enregistrerDestination(
  voyageId: number,
  destinationId: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = lireChamps(formData, CHAMPS_DESTINATION);
  const parsed = destinationSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const erreur = destinationId
    ? await executer(MODIFIER_DESTINATION, { id: destinationId, ...parsed.data }, values)
    : await executer(CREER_DESTINATION, { voyageId, ...parsed.data }, values);
  if (erreur) return erreur;

  revalidatePath(`/voyages/${voyageId}`);
  if (destinationId) revalidatePath(`/voyages/${voyageId}/destinations/${destinationId}`);
  return { ok: true };
}

export async function supprimerDestination(voyageId: number, destinationId: number): Promise<FormState> {
  const erreur = await executer(SUPPRIMER_DESTINATION, { id: destinationId });
  if (erreur) return erreur;
  revalidatePath(`/voyages/${voyageId}`);
  redirect(`/voyages/${voyageId}`);
}

// ---------- Activités ----------

const CHAMPS_ACTIVITE = ["nom", "categorie", "date", "description", "cout"] as const;

/** Crée (activiteId = null) ou modifie une activité de la destination destinationId. */
export async function enregistrerActivite(
  voyageId: number,
  destinationId: number,
  activiteId: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = lireChamps(formData, CHAMPS_ACTIVITE);
  const parsed = activiteSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const erreur = activiteId
    ? await executer(MODIFIER_ACTIVITE, { id: activiteId, ...parsed.data }, values)
    : await executer(CREER_ACTIVITE, { destinationId, ...parsed.data }, values);
  if (erreur) return erreur;

  revalidatePath(`/voyages/${voyageId}/destinations/${destinationId}`);
  revalidatePath(`/voyages/${voyageId}`);
  return { ok: true };
}

export async function supprimerActivite(voyageId: number, destinationId: number, activiteId: number): Promise<FormState> {
  const erreur = await executer(SUPPRIMER_ACTIVITE, { id: activiteId });
  if (erreur) return erreur;
  revalidatePath(`/voyages/${voyageId}/destinations/${destinationId}`);
  revalidatePath(`/voyages/${voyageId}`);
  return { ok: true };
}
