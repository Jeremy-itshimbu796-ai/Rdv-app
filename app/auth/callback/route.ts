import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { cheminInterne } from "@/lib/auth-utils";

/**
 * Retour des liens envoyés par email (confirmation d'inscription) :
 * échange le code contre une session, puis redirige vers une page interne.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const suite = cheminInterne(url.searchParams.get("next")) ?? "/dashboard";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(suite, url.origin));
    console.error("Échange du code impossible:", error.code ?? error.status);
  }

  return NextResponse.redirect(new URL("/auth/connexion?erreur=lien", url.origin));
}
