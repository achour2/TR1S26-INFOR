"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { voyagesApi } from "@/lib/api";
import { deconnecterSiNonAutorise, erreursDrf } from "@/lib/auth";
import { voyageSchema } from "@/lib/validation";
import { ApiError, type FormState } from "@/types";

const CHAMPS = ["titre", "description", "date_Debut", "date_Fin", "status"] as const;

/**
 * Crée (voyageId = null) ou modifie un voyage par l'API REST.
 * Liée à un formulaire avec useActionState : validation zod, puis appel à Django côté serveur.
 */
export async function enregistrerVoyage(
  voyageId: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = Object.fromEntries(CHAMPS.map((c) => [c, String(formData.get(c) ?? "")]));

  // 1. Validation front, avant d'appeler Django
  const parsed = voyageSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  // 2. Appel REST (POST ou PATCH)
  let id: number;
  try {
    const voyage = voyageId
      ? await voyagesApi.update(voyageId, parsed.data)
      : await voyagesApi.create(parsed.data);
    id = voyage.id;
  } catch (e) {
    await deconnecterSiNonAutorise(e);
    if (e instanceof ApiError && e.status === 400) {
      const { fieldErrors, general } = erreursDrf(e.details);
      return { error: general ?? e.message, fieldErrors, values };
    }
    if (e instanceof ApiError && e.status === 404) {
      // Django filtre les écritures sur le créateur : un participant reçoit 404.
      return { error: "Ce voyage n'existe pas ou vous n'en êtes pas le créateur.", values };
    }
    if (e instanceof ApiError) return { error: e.message, values };
    throw e;
  }

  // 3. Rafraîchir les pages qui affichent des voyages, puis aller au détail.
  //    redirect() est hors du try : il fonctionne en lançant une exception.
  revalidatePath("/voyages");
  revalidatePath("/dashboard");
  redirect(`/voyages/${id}`);
}

/** Supprime un voyage (ses destinations et activités suivent, CASCADE côté Django). */
export async function supprimerVoyage(voyageId: number): Promise<FormState> {
  try {
    await voyagesApi.remove(voyageId);
  } catch (e) {
    await deconnecterSiNonAutorise(e);
    if (e instanceof ApiError && e.status === 404) {
      return { error: "Seul le créateur du voyage peut le supprimer." };
    }
    return { error: e instanceof ApiError ? e.message : "Suppression impossible." };
  }
  revalidatePath("/voyages");
  revalidatePath("/dashboard");
  redirect("/voyages");
}
