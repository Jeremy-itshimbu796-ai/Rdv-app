"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { DELAIS_RELANCE, SEUILS_FIDELITE, etatFidelite } from "@/lib/fidelite";

const t = (cle: string) => obtenirTraducteur()(cle);

const reglagesSchema = z.object({
  active: z.boolean(),
  seuil: z.coerce
    .number()
    .int()
    .refine((n) => (SEUILS_FIDELITE as readonly number[]).includes(n), "actions.invalides"),
  recompense: z.string().trim().max(120, "fidelite.erreurs.recompenseLongue"),
  relanceJours: z.coerce
    .number()
    .int()
    .refine((n) => (DELAIS_RELANCE as readonly number[]).includes(n), "actions.invalides"),
});

/** Réglages de la carte de fidélité et du délai de relance (Paramètres > Fidélité). */
export async function enregistrerFidelite(input: z.input<typeof reglagesSchema>): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));
  const v = reglagesSchema.safeParse(input);
  if (!v.success) return actionError(t(v.error.issues[0]?.message ?? "actions.invalides"));

  const { error } = await createClient()
    .from("businesses")
    .update({
      fidelite_active: v.data.active,
      fidelite_seuil: v.data.seuil,
      fidelite_recompense: v.data.recompense || null,
      relance_jours: v.data.relanceJours,
    })
    .eq("id", business.id);
  if (error) {
    console.error("Réglages de fidélité non enregistrés:", error.code);
    return actionError(t("fidelite.erreurs.enregistrement"));
  }
  revalidatePath("/dashboard", "layout");
  return ACTION_OK;
}

/** Note qu'une récompense gagnée vient d'être offerte au client. */
export async function offrirRecompense(clientId: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(clientId).success) return actionError(t("clients.erreurs.introuvable"));
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));
  const supabase = createClient();

  const [{ data: client }, { count: visites }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, recompenses_utilisees")
      .eq("id", clientId)
      .eq("business_id", business.id)
      .maybeSingle(),
    supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("client_id", clientId)
      .eq("statut", "termine"),
  ]);
  if (!client) return actionError(t("clients.erreurs.introuvable"));

  const utilisees = Number(client.recompenses_utilisees ?? 0);
  const etat = etatFidelite(visites ?? 0, business.fidelite_seuil ?? 10, utilisees);
  if (etat.disponibles < 1) return actionError(t("fidelite.erreurs.aucuneRecompense"));

  // Mise à jour conditionnelle : deux clics simultanés n'offrent pas deux récompenses.
  const { data, error } = await supabase
    .from("clients")
    .update({ recompenses_utilisees: utilisees + 1 })
    .eq("id", clientId)
    .eq("business_id", business.id)
    .eq("recompenses_utilisees", utilisees)
    .select("id")
    .maybeSingle();
  if (error || !data) return actionError(t("fidelite.erreurs.miseAJour"));

  revalidatePath("/dashboard/clients", "layout");
  return ACTION_OK;
}

/** Note la date de relance (le message WhatsApp est ouvert par le navigateur). */
export async function marquerRelance(clientId: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(clientId).success) return actionError(t("clients.erreurs.introuvable"));
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const { data, error } = await createClient()
    .from("clients")
    .update({ relance_le: new Date().toISOString() })
    .eq("id", clientId)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return actionError(t("fidelite.erreurs.miseAJour"));

  revalidatePath("/dashboard/clients", "layout");
  return ACTION_OK;
}
