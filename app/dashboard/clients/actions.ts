"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { clientSchema } from "@/lib/validation";
import { nettoyerRecherche } from "@/lib/format";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";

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
  if (!z.string().uuid().safeParse(clientId).success) return actionError("Client introuvable.");
  const business = await obtenirBusiness();
  if (!business) return actionError("Votre session a expiré. Reconnectez-vous.");

  const validation = clientSchema.safeParse({
    nom: formData.get("nom") ?? "",
    telephone: formData.get("telephone") ?? "",
    notes: formData.get("notes") ?? "",
  });
  if (!validation.success) return actionError(validation.error.issues[0]?.message ?? "Informations invalides.");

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
  if (error?.code === "23505") return actionError("Un autre client utilise déjà ce numéro.");
  if (error || !data) return actionError("Impossible d'enregistrer cette fiche client.");

  revalidatePath("/dashboard/clients", "layout");
  return ACTION_OK;
}
