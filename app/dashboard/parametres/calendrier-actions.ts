"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";

/** Invalide l'ancien lien d'abonnement (à utiliser s'il a été partagé par erreur). */
export async function regenererLienCalendrier(): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError("Votre session a expiré. Reconnectez-vous.");

  const { error } = await createClient()
    .from("businesses")
    .update({ calendrier_token: randomUUID() })
    .eq("id", business.id);
  if (error) return actionError("Impossible de régénérer le lien. Veuillez réessayer.");

  revalidatePath("/dashboard/parametres");
  return ACTION_OK;
}
