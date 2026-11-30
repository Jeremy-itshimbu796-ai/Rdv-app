import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Client Supabase côté serveur, lié aux cookies de la requête.
 * Dans une Server Action ou un Route Handler, les cookies de session sont écrits
 * (connexion, déconnexion, rafraîchissement). Dans un Server Component, l'écriture
 * est interdite par Next.js : on l'ignore, le middleware s'en charge.
 */
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Appel depuis un Server Component : sans effet.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Appel depuis un Server Component : sans effet.
        }
      },
    },
  });
}
