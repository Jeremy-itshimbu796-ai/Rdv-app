import "server-only";

import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

/** Liste des emails administrateurs, lue uniquement côté serveur (variable ADMIN_EMAILS). */
function emailsAdmin(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function estEmailAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return emailsAdmin().includes(email.toLowerCase());
}

/**
 * Retourne l'utilisateur connecté s'il est administrateur, sinon null.
 * Vérification faite à chaque appel avec getUser() (jeton revalidé par Supabase Auth).
 */
export async function obtenirAdmin(): Promise<User | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !estEmailAdmin(user.email)) return null;
  return user;
}

/**
 * Client service_role réservé aux administrateurs.
 * Lève une erreur si l'appelant n'est pas admin : à utiliser dans toutes
 * les pages et Server Actions de /admin, jamais createAdminClient() directement.
 */
export async function creerClientAdminVerifie() {
  const admin = await obtenirAdmin();
  if (!admin) throw new Error("ACCES_ADMIN_REFUSE");
  return { supabase: createAdminClient(), admin };
}
