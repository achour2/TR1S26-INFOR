import { NextResponse, type NextRequest } from "next/server";


// Il s'exécute avant chaque page protégée et gère les trois cas exigés :
//   token absent → login · token expiré → rafraîchi avec le refresh token · refresh invalide → login.

const ACCESS_MAX_AGE = 60 * 5; // = ACCESS_TOKEN_LIFETIME de SimpleJWT

export async function proxy(request: NextRequest) {

    // Page d'accueil : un utilisateur connecté va directement à son tableau de bord
  if (request.nextUrl.pathname === "/") {
    const connecte = request.cookies.has("access_token") || request.cookies.has("refresh_token");
    return connecte ? NextResponse.redirect(new URL("/dashboard", request.url)) : NextResponse.next();
  }
    // Le cookie access_token expire en même temps que le JWT : s'il est là, le token est encore valide.
  if (request.cookies.get("access_token")) return NextResponse.next();

  const refresh = request.cookies.get("refresh_token")?.value;
  if (refresh) {
    const r = await fetch(`${process.env.DJANGO_API_URL}/api/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    }).catch(() => null);

    if (r?.ok) {
      const { access } = (await r.json()) as { access: string };
      request.cookies.set("access_token", access); // visible par la page de CETTE requête
      const res = NextResponse.next({ request: { headers: request.headers } });
      res.cookies.set("access_token", access, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: ACCESS_MAX_AGE,
      });
      return res;
    }
  }

  // Aucun token valide : retour au login, en gardant la page demandée pour y revenir ensuite
  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  if (refresh) login.searchParams.set("expired", "1");
  const res = NextResponse.redirect(login);
  res.cookies.delete("refresh_token");
  return res;
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/voyages/:path*"],
};

