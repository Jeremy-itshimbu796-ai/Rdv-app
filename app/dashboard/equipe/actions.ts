"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

const t = (cle: string) => obtenirTraducteur()(cle);
const MSG_SESSION = () => t("actions.session");
const heure = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const collaborateurSchema = z.object({
  nom: z.string().trim().min(1, "equipe.erreurs.nom").max(60, "equipe.erreurs.nomLong"),
  couleur: z.string().regex(/^#[0-9a-fA-F]{6}$/, "equipe.erreurs.couleur"),
  actif: z.boolean(),
});

const horairesSchema = z
  .array(
    z
      .object({ ferme: z.boolean(), ouverture: heure, fermeture: heure })
      .refine((h) => h.ferme || h.ouverture < h.fermeture, "equipe.erreurs.fermeture"),
  )
  .length(7);

const ficheSchema = z.object({
  collaborateur: collaborateurSchema,
  serviceIds: z.array(z.string().uuid()).max(200),
  /** null = horaires du commerce. Index 0 = dimanche … 6 = samedi. */
  horaires: horairesSchema.nullable(),
});

export type FicheCollaborateur = z.input<typeof ficheSchema>;

function revalider() {
  revalidatePath("/dashboard/equipe");
  revalidatePath("/dashboard/agenda");
}

/**
 * Prestations d'un employé. Règle en base : un service SANS ligne dans service_collaborateurs
 * est réalisé par tous les employés. On garde cette règle en ajoutant/retirant des lignes.
 */
async function enregistrerPrestations(
  supabase: ReturnType<typeof createClient>,
  businessId: string,
  collaborateurId: string,
  serviceIds: string[],
) {
  const [{ data: services }, { data: equipe }, { data: liens }] = await Promise.all([
    supabase.from("services").select("id").eq("business_id", businessId),
    supabase.from("collaborateurs").select("id").eq("business_id", businessId).eq("actif", true),
    supabase.from("service_collaborateurs").select("service_id, collaborateur_id"),
  ]);
  const idsEquipe = new Set((equipe ?? []).map((c) => c.id as string));
  idsEquipe.add(collaborateurId);
  const voulus = new Set(serviceIds);

  for (const { id: serviceId } of services ?? []) {
    const lignes = (liens ?? []).filter((l) => l.service_id === serviceId).map((l) => l.collaborateur_id as string);
    const tousAvant = lignes.length === 0;
    const realiseAvant = tousAvant || lignes.includes(collaborateurId);
    const realiseApres = voulus.has(serviceId);
    if (realiseAvant === realiseApres) continue;

    let apres: Set<string>;
    if (tousAvant) {
      apres = new Set(idsEquipe); // on part de « tout le monde »
    } else {
      apres = new Set(lignes);
    }
    if (realiseApres) apres.add(collaborateurId);
    else apres.delete(collaborateurId);

    // Si toute l'équipe active réalise le service, on revient à « aucune ligne = tous ».
    const tousApres = Array.from(idsEquipe).every((id) => apres.has(id));
    await supabase.from("service_collaborateurs").delete().eq("service_id", serviceId);
    if (!tousApres && apres.size > 0) {
      await supabase
        .from("service_collaborateurs")
        .insert(Array.from(apres).map((id) => ({ service_id: serviceId, collaborateur_id: id })));
    }
  }
}

async function enregistrerHoraires(
  supabase: ReturnType<typeof createClient>,
  collaborateurId: string,
  horaires: z.output<typeof horairesSchema> | null,
) {
  await supabase.from("collaborateur_horaires").delete().eq("collaborateur_id", collaborateurId);
  if (!horaires) return null;
  const { error } = await supabase.from("collaborateur_horaires").insert(
    horaires.map((h, jour) => ({
      collaborateur_id: collaborateurId,
      jour_semaine: jour,
      ferme: h.ferme,
      heure_ouverture: h.ouverture,
      heure_fermeture: h.fermeture,
    })),
  );
  return error;
}

export async function enregistrerCollaborateur(
  collaborateurId: string | null,
  fiche: FicheCollaborateur,
): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION());
  if (collaborateurId && !z.string().uuid().safeParse(collaborateurId).success)
    return actionError(t("equipe.erreurs.introuvable"));

  const v = ficheSchema.safeParse(fiche);
  if (!v.success) return actionError(t(v.error.issues[0]?.message ?? "actions.invalides"));
  const supabase = createClient();

  let id = collaborateurId;
  if (id) {
    const { data, error } = await supabase
      .from("collaborateurs")
      .update(v.data.collaborateur)
      .eq("id", id)
      .eq("business_id", business.id)
      .select("id")
      .maybeSingle();
    if (error || !data) return actionError(t("equipe.erreurs.enregistrement"));
  } else {
    const { count } = await supabase
      .from("collaborateurs")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id);
    const { data, error } = await supabase
      .from("collaborateurs")
      .insert({ ...v.data.collaborateur, business_id: business.id, ordre: count ?? 0 })
      .select("id")
      .single();
    if (error || !data) return actionError(t("equipe.erreurs.ajout"));
    id = data.id as string;
  }

  await enregistrerPrestations(supabase, business.id, id!, v.data.serviceIds);
  const erreurHoraires = await enregistrerHoraires(supabase, id!, v.data.horaires);
  if (erreurHoraires) return actionError(t("equipe.erreurs.horaires"));

  revalider();
  return ACTION_OK;
}

export async function supprimerCollaborateur(collaborateurId: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(collaborateurId).success) return actionError(t("equipe.erreurs.introuvable"));
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION());

  // Les rendez-vous de l'employé sont conservés (ils deviennent « non attribués »).
  const { error } = await createClient()
    .from("collaborateurs")
    .delete()
    .eq("id", collaborateurId)
    .eq("business_id", business.id);
  if (error) return actionError(t("equipe.erreurs.suppression"));

  revalider();
  return ACTION_OK;
}
