import { NextResponse } from "next/server";

// POST : bouton « Se déconnecter ».
// GET  : lien direct (/api/auth/logout?expired=1) pour une session expirée.
function deconnecter(request: Request) {
  const url = new URL("/login", request.url);
  if (new URL(request.url).searchParams.has("expired")) url.searchParams.set("expired", "1");
  // 303 : après un POST, le navigateur suit la redirection en GET
  const response = NextResponse.redirect(url, 303);
  response.cookies.delete("access_token");
  response.cookies.delete("refresh_token");
  return response;
}

export const GET = deconnecter;
export const POST = deconnecter;
