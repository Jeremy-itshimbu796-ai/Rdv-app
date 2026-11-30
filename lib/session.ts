import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";
import type { Business } from "@/lib/types";

/**
 * Utilisateur connecté, mis en cache pour la durée d'une requête :
 * le layout et la page partagent le même appel à Supabase Auth.
 */
export const obtenirUtilisateur = cache(async (): Promise<User | null> => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** Commerce de l'utilisateur connecté (mis en cache pour la requête), ou null. */
export const obtenirBusiness = cache(async (): Promise<Business | null> => {
  const user = await obtenirUtilisateur();
  if (!user) return null;
  const { data } = await createClient().from("businesses").select("*").eq("owner_id", user.id).maybeSingle();
  return (data as Business | null) ?? null;
});

/** Pour les pages du dashboard : redirige si la session ou le commerce manque. */
export async function exigerBusiness(): Promise<Business> {
  const user = await obtenirUtilisateur();
  if (!user) redirect("/auth/connexion");
  const business = await obtenirBusiness();
  if (!business) redirect("/auth/inscription");
  return business;
}
