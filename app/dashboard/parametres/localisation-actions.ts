"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { estCodePays, trouverPays } from "@/lib/pays";

const localisationSchema = z
  .object({
    ville: z.string().trim().max(80, "Ville : 80 caractères maximum."),
    commune: z.string().trim().max(80, "Commune ou quartier : 80 caractères maximum."),
    indications: z.string().trim().max(300, "Indications : 300 caractères maximum."),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    pays: z.string().refine(estCodePays, "Pays invalide."),
    fuseau: z.string(),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), "Position incomplète.")
  .refine(
    (v) => trouverPays(v.pays).fuseaux.some((f) => f.valeur === v.fuseau),
    "Ce fuseau horaire ne correspond pas au pays choisi.",
  );

export async function enregistrerLocalisation(input: z.input<typeof localisationSchema>): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError("Votre session a expiré. Reconnectez-vous.");

  const v = localisationSchema.safeParse(input);
  if (!v.success) return actionError(v.error.issues[0]?.message ?? "Informations invalides.");

  const { error } = await createClient()
    .from("businesses")
    .update({
      ville: v.data.ville || null,
      commune: v.data.commune || null,
      indications: v.data.indications || null,
      // 6 décimales ≈ 10 cm : largement suffisant, et évite de stocker du bruit.
      latitude: v.data.latitude === null ? null : Number(v.data.latitude.toFixed(6)),
      longitude: v.data.longitude === null ? null : Number(v.data.longitude.toFixed(6)),
      fuseau_horaire: v.data.fuseau,
      pays: v.data.pays,
    })
    .eq("id", business.id);
  if (error) {
    console.error("Localisation non enregistrée:", error.code);
    return actionError("Impossible d'enregistrer la localisation. Veuillez réessayer.");
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/${business.slug}`);
  return ACTION_OK;
}
