"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { estCodePays, trouverPays } from "@/lib/pays";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);

const localisationSchema = z
  .object({
    ville: z.string().trim().max(80, "parametres.erreurs.ville"),
    commune: z.string().trim().max(80, "parametres.erreurs.commune"),
    indications: z.string().trim().max(300, "parametres.erreurs.indications"),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    pays: z.string().refine(estCodePays, "parametres.erreurs.pays"),
    fuseau: z.string(),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), "parametres.erreurs.position")
  .refine((v) => trouverPays(v.pays).fuseaux.some((f) => f.valeur === v.fuseau), "parametres.erreurs.fuseauPays");

export async function enregistrerLocalisation(input: z.input<typeof localisationSchema>): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(t("actions.session"));

  const v = localisationSchema.safeParse(input);
  if (!v.success) return actionError(t(v.error.issues[0]?.message ?? "actions.invalides"));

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
    return actionError(t("parametres.erreurs.localisation"));
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/${business.slug}`);
  return ACTION_OK;
}
