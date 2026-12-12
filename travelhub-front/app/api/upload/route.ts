import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { voyagesApi } from "@/lib/api";
import { ApiError } from "@/types";

const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/**
 * Upload de l'image d'un voyage.
 * La clé Supabase (service_role) reste ici, côté serveur : elle n'est jamais envoyée au navigateur.
 * Le fichier va dans Supabase Storage ; son URL publique est enregistrée dans Django (image_url).
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const voyageId = Number(form?.get("voyageId"));

  if (!(file instanceof File) || !voyageId) {
    return NextResponse.json({ error: "Fichier ou voyage manquant." }, { status: 400 });
  }
  if (!TYPES[file.type]) {
    return NextResponse.json({ error: "Formats acceptés : JPG, PNG, WebP." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Image trop lourde (5 Mo maximum)." }, { status: 400 });
  }

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET = "trip-images" } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Supabase n'est pas configuré sur le serveur." }, { status: 500 });
  }

  // 1. Django vérifie le token ET que l'utilisateur est bien le créateur du voyage
  try {
    await voyagesApi.update(voyageId, {}); // PATCH vide : 404 si ce n'est pas son voyage
  } catch (e) {
    const status = e instanceof ApiError && e.status ? e.status : 502;
    const message = status === 404 ? "Seul le créateur du voyage peut changer son image." : e instanceof Error ? e.message : "Erreur";
    return NextResponse.json({ error: message }, { status });
  }

  // 2. Envoi dans Supabase Storage, sous un nom unique
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const path = `voyages/${voyageId}/${crypto.randomUUID()}.${TYPES[file.type]}`;
  const { error } = await supabase.storage.from(SUPABASE_BUCKET).upload(path, file, { contentType: file.type });
  if (error) {
    return NextResponse.json({ error: "Échec de l'envoi vers Supabase." }, { status: 502 });
  }

  // 3. URL publique enregistrée dans Django
  const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
  try {
    await voyagesApi.update(voyageId, { image_url: data.publicUrl });
  } catch {
    return NextResponse.json({ error: "Image envoyée, mais impossible de l'associer au voyage." }, { status: 502 });
  }

  revalidatePath(`/voyages/${voyageId}`);
  revalidatePath("/voyages");
  return NextResponse.json({ url: data.publicUrl });
}
