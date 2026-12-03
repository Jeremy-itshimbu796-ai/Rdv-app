"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { clientSchema } from "@/lib/validation";
import { nettoyerRecherche } from "@/lib/format";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);

export type ClientTrouve = { id: string; nom: string; telephone: string };

/** Autocomplétion dans la création de rendez-vous (nom ou numéro). */
export async function rechercherClients(texte: string): Promise<ClientTrouve[]> {
  const business = await obtenirBusiness();
  const recherche = nettoyerRecherche(String(texte ?? ""));
  if (!business || recherche.length < 2) return [];

  const { data } = await createClient()
    .from("clients")
    .select("id, nom, telephone")
    .eq("business_id", business.id)
    .or(`nom.ilike.*${recherche}*,telephone.ilike.*${recherche.replace(/\s/g, "")}*`)
    .order("nom")
    .limit(8);
  return (data ?? []) as ClientTrouve[];
}

export async function modifierClient(clientId: string, formData: FormData): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(clientId).success) return actionError(t("clients.erreurs.introuvable"));
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const validation = clientSchema.safeParse({
    nom: formData.get("nom") ?? "",
    telephone: formData.get("telephone") ?? "",
    notes: formData.get("notes") ?? "",
  });
  if (!validation.success) return actionError(t(validation.error.issues[0]?.message ?? "actions.invalides"));

  const { data, error } = await createClient()
    .from("clients")
    .update({
      nom: validation.data.nom,
      telephone: validation.data.telephone,
      notes: validation.data.notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", clientId)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error?.code === "23505") return actionError(t("clients.erreurs.numeroPris"));
  if (error || !data) return actionError(t("clients.erreurs.enregistrement"));

  revalidatePath("/dashboard/clients", "layout");
  return ACTION_OK;
}
