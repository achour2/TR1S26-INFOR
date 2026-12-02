import { NextResponse} from "next/server";
const cookieOptions = (maxAge: number) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
});

export async function POST(request: Request) { const { username, password } = await request.json(); let res: Response; 
try { res = await fetch(`${process.env.DJANGO_API_URL}/api/token/`,
     { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }),

}); } 
catch { return NextResponse.json({ error: "Serveur injoignable." }, { status: 503 }); }
 if (!res.ok) { return NextResponse.json({ error: "Identifiants invalides." }, { status: 401 }); }
  const { access, refresh } = await res.json(); const response = NextResponse.json({ ok: true }); 
 response.cookies.set("access_token", access, cookieOptions(60 * 5)); // = ACCESS_TOKEN_LIFETIME response.cookies.set("refresh_token", refresh, cookieOptions(60 * 60 * 24)); return response;}