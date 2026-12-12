import { NextResponse } from "next/server";
import { enrichissementApi } from "@/lib/api";
import { ApiError } from "@/types";

/**
 * Relais serveur pour la carte météo (rendue côté client).
 * Le navigateur appelle cette route ; elle lit le cookie httpOnly et interroge Django,
 * qui contacte Open-Meteo et Countries. Le front ne parle jamais aux API externes.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    return NextResponse.json(await enrichissementApi.get(id));
  } catch (e) {
    const status = e instanceof ApiError && e.status ? e.status : 502;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur" }, { status });
  }
}
