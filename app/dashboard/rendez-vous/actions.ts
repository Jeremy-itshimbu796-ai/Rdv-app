"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { statutRendezVousSchema } from "@/lib/validation";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);

export async function changerStatut(appointmentId: string, statut: string): Promise<ActionResult> {
  const validation = statutRendezVousSchema.safeParse(statut);
  if (!validation.success) return actionError(t("listeRdv.erreurs.statut"));
  if (!z.string().uuid().safeParse(appointmentId).success) return actionError(t("listeRdv.erreurs.introuvable"));

  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const annulation = validation.data === "annule";
  const { data, error } = await createClient()
    .from("appointments")
    .update({
      statut: validation.data,
      ...(annulation ? { annule_le: new Date().toISOString(), annule_par: "pro" } : {}),
    })
    .eq("id", appointmentId)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return actionError(t("listeRdv.erreurs.miseAJour"));

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/agenda");
  revalidatePath("/dashboard/rendez-vous");
  revalidatePath("/dashboard/clients", "layout");
  return ACTION_OK;
}
