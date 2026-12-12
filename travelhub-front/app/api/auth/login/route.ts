import { NextResponse } from "next/server";

// Durées alignées sur SimpleJWT (réglages par défaut du TP1 : access 5 min, refresh 1 jour).
const ACCESS_MAX_AGE = 60 * 5;
const REFRESH_MAX_AGE = 60 * 60 * 24;

const cookieOptions = (maxAge: number) => ({
  httpOnly: true, // illisible par JavaScript → le token ne peut pas être volé par une faille XSS
  secure: process.env.NODE_ENV === "production", // HTTPS obligatoire 
  sameSite: "lax" as const, // limite le CSRF
  path: "/",
  maxAge,
});

/** Login : transmet les identifiants à Django, puis range les deux JWT dans des cookies httpOnly. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) {
    return NextResponse.json({ error: "Nom d'utilisateur et mot de passe requis." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(`${process.env.DJANGO_API_URL}/api/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ error: "Serveur injoignable. Réessayez plus tard." }, { status: 503 });
  }

  if (!res.ok) {
    // SimpleJWT répond 401 pour de mauvais identifiants ou un compte inactif (non vérifié)
    return NextResponse.json({ error: "Identifiants invalides ou compte non activé." }, { status: 401 });
  }

  const { access, refresh } = (await res.json()) as { access: string; refresh: string };
  const response = NextResponse.json({ ok: true });
  response.cookies.set("access_token", access, cookieOptions(ACCESS_MAX_AGE));
  response.cookies.set("refresh_token", refresh, cookieOptions(REFRESH_MAX_AGE));
  return response;
}
