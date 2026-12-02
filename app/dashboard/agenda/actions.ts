"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { obtenirBusiness } from "@/lib/session";
import { FUSEAU_DEFAUT, versUtc } from "@/lib/fuseau";
import { indisponibiliteSchema, rendezVousProSchema, type RendezVousProInput } from "@/lib/validation";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";

const MSG_SESSION = "Votre session a expiré. Reconnectez-vous.";

function revaliderAgenda() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/agenda");
  revalidatePath("/dashboard/rendez-vous");
  revalidatePath("/dashboard/clients", "layout");
}

/** Traduit les erreurs Postgres courantes en messages compréhensibles. */
function messageErreurRdv(code: string | undefined): string {
  if (code === "23P01") return "Ce créneau chevauche un autre rendez-vous confirmé.";
  if (code === "23514") return "Les informations du rendez-vous sont invalides.";
  return "Impossible d'enregistrer ce rendez-vous. Veuillez réessayer.";
}

type Resolution =
  | {
      ok: true;
      clientNom: string;
      clientTelephone: string;
      clientId: string | null;
      duree: number;
      serviceId: string | null;
      collaborateurId: string | null;
    }
  | { ok: false; erreur: string };

/** Vérifie que client et service appartiennent bien au commerce (RLS) et complète les valeurs. */
async function resoudre(
  supabase: ReturnType<typeof createClient>,
  donnees: z.output<typeof rendezVousProSchema>,
): Promise<Resolution> {
  let clientNom = donnees.clientNom ?? "";
  let clientTelephone = (donnees.clientTelephone ?? "").replace(/[\s.\-()]/g, "");
  let clientId: string | null = null;

  if (donnees.clientId) {
    const { data: client } = await supabase
      .from("clients")
      .select("id, nom, telephone")
      .eq("id", donnees.clientId)
      .maybeSingle();
    if (!client) return { ok: false, erreur: "Ce client est introuvable." };
    clientNom = client.nom;
    clientTelephone = client.telephone;
    clientId = client.id;
  }

  if (donnees.serviceId) {
    const { data: service } = await supabase.from("services").select("id").eq("id", donnees.serviceId).maybeSingle();
    if (!service) return { ok: false, erreur: "Ce service est introuvable." };
  }

  const collaborateurId = donnees.collaborateurId ?? null;
  if (collaborateurId) {
    const { data: membre } = await supabase.from("collaborateurs").select("id").eq("id", collaborateurId).maybeSingle();
    if (!membre) return { ok: false, erreur: "Cet employé est introuvable." };
  }

  return {
    ok: true,
    clientNom,
    clientTelephone,
    clientId,
    duree: donnees.duree,
    serviceId: donnees.serviceId,
    collaborateurId,
  };
}

export async function creerRendezVous(input: RendezVousProInput): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION);

  const validation = rendezVousProSchema.safeParse(input);
  if (!validation.success) return actionError(validation.error.issues[0]?.message ?? "Informations invalides.");
  const donnees = validation.data;

  const supabase = createClient();
  const r = await resoudre(supabase, donnees);
  if (!r.ok) return actionError(r.erreur);

  const dateHeure = versUtc(donnees.date, donnees.heure, business.fuseau_horaire || FUSEAU_DEFAUT);

  const { data: rdv, error } = await supabase
    .from("appointments")
    .insert({
      business_id: business.id,
      service_id: r.serviceId,
      collaborateur_id: r.collaborateurId,
      client_id: r.clientId,
      client_nom: r.clientNom,
      client_telephone: r.clientTelephone,
      date_heure: dateHeure.toISOString(),
      duree_minutes: r.duree,
      notes: donnees.notes || null,
      source: "manuel",
    })
    .select("id")
    .single();
  if (error || !rdv) {
    console.error("Création du rendez-vous impossible:", error?.code);
    return actionError(messageErreurRdv(error?.code));
  }

  // Confirmation WhatsApp facultative : reminder_logs n'est écrit que par le serveur.
  if (donnees.envoyerConfirmation) {
    const { error: erreurRappel } = await createAdminClient().from("reminder_logs").insert({
      appointment_id: rdv.id,
      type_rappel: "confirmation",
      statut: "pending",
      next_attempt_at: new Date().toISOString(),
    });
    if (erreurRappel) console.error("Confirmation WhatsApp non programmée:", erreurRappel.code);
  }

  revaliderAgenda();
  return ACTION_OK;
}

export async function modifierRendezVous(appointmentId: string, input: RendezVousProInput): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(appointmentId).success) return actionError("Rendez-vous introuvable.");
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION);

  const validation = rendezVousProSchema.safeParse(input);
  if (!validation.success) return actionError(validation.error.issues[0]?.message ?? "Informations invalides.");
  const donnees = validation.data;

  const supabase = createClient();
  const r = await resoudre(supabase, donnees);
  if (!r.ok) return actionError(r.erreur);

  const dateHeure = versUtc(donnees.date, donnees.heure, business.fuseau_horaire || FUSEAU_DEFAUT);
  const { data, error } = await supabase
    .from("appointments")
    .update({
      service_id: r.serviceId,
      collaborateur_id: r.collaborateurId,
      client_nom: r.clientNom,
      client_telephone: r.clientTelephone,
      ...(r.clientId ? { client_id: r.clientId } : {}),
      date_heure: dateHeure.toISOString(),
      duree_minutes: r.duree,
      notes: donnees.notes || null,
    })
    .eq("id", appointmentId)
    .eq("business_id", business.id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("Modification du rendez-vous impossible:", error.code);
    return actionError(error ? messageErreurRdv(error.code) : "Rendez-vous introuvable.");
  }

  revaliderAgenda();
  return ACTION_OK;
}

export async function creerIndisponibilite(input: z.input<typeof indisponibiliteSchema>): Promise<ActionResult> {
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION);

  const validation = indisponibiliteSchema.safeParse(input);
  if (!validation.success) return actionError(validation.error.issues[0]?.message ?? "Informations invalides.");
  const v = validation.data;
  const fuseau = business.fuseau_horaire || FUSEAU_DEFAUT;

  const { error } = await createClient()
    .from("indisponibilites")
    .insert({
      business_id: business.id,
      debut: versUtc(v.dateDebut, v.heureDebut, fuseau).toISOString(),
      fin: versUtc(v.dateFin, v.heureFin, fuseau).toISOString(),
      motif: v.motif || null,
      collaborateur_id: v.collaborateurId ?? null,
    });
  if (error) {
    console.error("Indisponibilité non enregistrée:", error.code);
    return actionError("Impossible d'enregistrer cette indisponibilité.");
  }

  revaliderAgenda();
  return ACTION_OK;
}

export async function supprimerIndisponibilite(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return actionError("Indisponibilité introuvable.");
  const business = await obtenirBusiness();
  if (!business) return actionError(MSG_SESSION);

  const { error } = await createClient().from("indisponibilites").delete().eq("id", id).eq("business_id", business.id);
  if (error) return actionError("Impossible de supprimer cette indisponibilité.");

  revaliderAgenda();
  return ACTION_OK;
}
