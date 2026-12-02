"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";

/** Masque ou réaffiche un avis sur la page publique (l'avis reste dans les statistiques). */
export async function basculerPublicationAvis(avisId: string, publie: boolean): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(avisId).success || typeof publie !== "boolean") {
    return actionError("Avis introuvable.");
  }
  const business = await obtenirBusiness();
  if (!business) return actionError("Votre session a expiré. Reconnectez-vous.");

  const { data, error } = await createClient()
    .from("avis")
    .update({ publie })
    .eq("id", avisId)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return actionError("Impossible de modifier cet avis.");

  revalidatePath("/dashboard/avis");
  revalidatePath(`/${business.slug}`);
  return ACTION_OK;
}

const reglagesSchema = z.object({
  avisActifs: z.boolean(),
  lienAvisGoogle: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || /^https:\/\/\S{4,}$/.test(v), "Le lien doit commencer par https://"),
  delaiModificationHeures: z.coerce.number().int().min(0).max(72),
});

export async function enregistrerReglagesReservation(input: z.input<typeof reglagesSchema>): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError("Votre session a expiré. Reconnectez-vous.");
  const v = reglagesSchema.safeParse(input);
  if (!v.success) return actionError(v.error.issues[0]?.message ?? "Réglages invalides.");

  const { error } = await createClient()
    .from("businesses")
    .update({
      avis_actifs: v.data.avisActifs,
      lien_avis_google: v.data.lienAvisGoogle || null,
      delai_modification_heures: v.data.delaiModificationHeures,
    })
    .eq("id", business.id);
  if (error) {
    console.error("Réglages de réservation non enregistrés:", error.code);
    return actionError("Impossible d'enregistrer ces réglages. Veuillez réessayer.");
  }

  revalidatePath("/dashboard/parametres");
  revalidatePath(`/${business.slug}`);
  return ACTION_OK;
}
