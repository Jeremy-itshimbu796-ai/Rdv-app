"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);

/** Change le statut d'une inscription : « prevenu » (message WhatsApp envoyé), « reserve » ou « retire ». */
export async function changerStatutAttente(
  id: string,
  statut: "prevenu" | "reserve" | "retire",
): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return actionError(t("attente.erreurs.introuvable"));
  if (!["prevenu", "reserve", "retire"].includes(statut)) return actionError(t("actions.invalides"));
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const { data, error } = await createClient()
    .from("liste_attente")
    .update({ statut, ...(statut === "prevenu" ? { prevenu_le: new Date().toISOString() } : {}) })
    .eq("id", id)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return actionError(t("attente.erreurs.miseAJour"));

  revalidatePath("/dashboard/attente");
  return ACTION_OK;
}
