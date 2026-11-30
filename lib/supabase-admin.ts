import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase avec la clé service_role : contourne la RLS.
 * Uniquement côté serveur ("server-only" fait échouer le build s'il est
 * importé dans un composant client). Dans /admin, passer par
 * creerClientAdminVerifie() de lib/admin-auth.ts.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) throw new Error("Configuration Supabase serveur incomplète.");

  return createSupabaseClient(url, cle, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
