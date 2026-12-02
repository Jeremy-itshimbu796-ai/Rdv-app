import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Routes qui exigent une session. */
const ROUTES_PROTEGEES = ["/dashboard", "/admin"];
/**
 * Pages d'authentification inutiles pour un utilisateur déjà connecté.
 * (/auth/inscription n'y figure pas : le dashboard y renvoie un compte sans espace,
 * l'ajouter créerait une boucle de redirection.)
 */
const ROUTES_INVITE = ["/auth/connexion"];

function commencePar(chemin: string, prefixes: string[]): boolean {
  return prefixes.some((prefixe) => chemin === prefixe || chemin.startsWith(`${prefixe}/`));
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({ request });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    },
  );

  // Rafraîchit la session et enregistre les jetons renouvelés dans les cookies de la réponse.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Un cookie de rafraîchissement périmé serait sinon réessayé à chaque requête.
  if (error?.code === "refresh_token_not_found") {
    await supabase.auth.signOut();
  }

  const chemin = request.nextUrl.pathname;

  // Première barrière : les layouts /dashboard et /admin revérifient côté serveur,
  // et chaque Server Action admin revérifie aussi l'appelant.
  if (!user && commencePar(chemin, ROUTES_PROTEGEES)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/connexion";
    url.search = "";
    url.searchParams.set("redirect", `${chemin}${request.nextUrl.search}`);
    return copierCookies(response, NextResponse.redirect(url));
  }

  if (user && commencePar(chemin, ROUTES_INVITE)) {
    // Déjà connecté : on suit le paramètre redirect s'il désigne une page interne, sinon le dashboard.
    const demande = request.nextUrl.searchParams.get("redirect") ?? "";
    const interne = /^\/(dashboard|admin)(\/[\w\-/]*)?$/.test(demande) ? demande : "/dashboard";
    return copierCookies(response, NextResponse.redirect(new URL(interne, request.url)));
  }

  return response;
}

/** Conserve les cookies de session éventuellement renouvelés lors d'une redirection. */
function copierCookies(source: NextResponse, cible: NextResponse): NextResponse {
  source.cookies.getAll().forEach((cookie) => cible.cookies.set(cookie));
  return cible;
}

export const config = {
  matcher: [
    // Tout sauf les fichiers statiques, le service worker, le manifeste et le webhook Chariow.
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|workbox-.*|api/chariow/webhook|api/calendrier|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
