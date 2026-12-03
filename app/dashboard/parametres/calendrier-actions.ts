"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);

/** Invalide l'ancien lien d'abonnement (à utiliser s'il a été partagé par erreur). */
export async function regenererLienCalendrier(): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const { error } = await createClient()
    .from("businesses")
    .update({ calendrier_token: randomUUID() })
    .eq("id", business.id);
  if (error) return actionError(t("parametres.erreurs.lien"));

  revalidatePath("/dashboard/parametres");
  return ACTION_OK;
}
