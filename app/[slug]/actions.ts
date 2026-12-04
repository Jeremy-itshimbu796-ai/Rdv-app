"use server";

import { createClient } from "@/lib/supabase-server";
import { disponibilitesSchema, reservationSchema } from "@/lib/validation";
import { ipClient, limiteAtteinte } from "@/lib/rate-limit";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export interface ReservationInput {
  slug: string;
  serviceId: string;
  date: string;
  heure: string;
  clientNom: string;
  clientTelephone: string;
  collaborateurId?: string | null;
}

export interface ReservationResult {
  success: boolean;
  error?: string;
  appointmentId?: string;
}

export interface CreneauPublic {
  heure: string;
  disponible: boolean;
}

export type CollaborateurPublic = { id: string; nom: string; couleur: string };

/** Employés proposés au client pour une prestation (étape « Avec qui ? »). */
export async function chargerCollaborateursPublics(slug: string, serviceId: string): Promise<CollaborateurPublic[]> {
  const v = disponibilitesSchema.pick({ slug: true, serviceId: true }).safeParse({ slug, serviceId });
  if (!v.success) return [];
  const { data, error } = await createClient().rpc("lister_collaborateurs_publics", {
    p_slug: v.data.slug,
    p_service_id: v.data.serviceId,
  });
  if (error) return []; // sans la migration phase 3 : pas d'étape « Avec qui ? »
  return (data ?? []) as CollaborateurPublic[];
}

export async function chargerCreneauxPublics(input: {
  slug: string;
  serviceId: string;
  date: string;
  collaborateurId?: string | null;
}): Promise<{ success: boolean; creneaux: CreneauPublic[]; error?: string }> {
  const t = obtenirTraducteur();
  const resultat = disponibilitesSchema.safeParse(input);
  if (!resultat.success) {
    return { success: false, creneaux: [], error: t("reservation.erreurs.dateService") };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("lister_creneaux_publics", {
    p_slug: resultat.data.slug,
    p_service_id: resultat.data.serviceId,
    p_date: resultat.data.date,
    ...(resultat.data.collaborateurId ? { p_collaborateur_id: resultat.data.collaborateurId } : {}),
  });

  if (error) {
    console.error("Erreur de chargement des créneaux:", error.code);
    return { success: false, creneaux: [], error: t("reservation.erreurs.disponibilites") };
  }

  return { success: true, creneaux: (data ?? []) as CreneauPublic[] };
}

/**
 * Crée un rendez-vous. Revérifie la disponibilité côté serveur
 * juste avant l'insertion pour éviter les doubles réservations
 * (deux personnes qui cliquent sur le même créneau en même temps).
 */
export async function creerReservation(input: ReservationInput): Promise<ReservationResult> {
  const t = obtenirTraducteur();
  if (await limiteAtteinte(`reservation:${ipClient()}`, 5, 10 * 60_000)) {
    return { success: false, error: t("reservation.erreurs.tropDeTentatives") };
  }

  const resultat = reservationSchema.safeParse(input);
  if (!resultat.success) {
    return { success: false, error: t(resultat.error.issues[0]?.message ?? "reservation.infosInvalides") };
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc("creer_reservation_publique", {
    p_slug: resultat.data.slug,
    p_service_id: resultat.data.serviceId,
    p_date: resultat.data.date,
    p_heure: resultat.data.heure,
    p_client_nom: resultat.data.clientNom,
    p_client_telephone: resultat.data.clientTelephone,
    ...(resultat.data.collaborateurId ? { p_collaborateur_id: resultat.data.collaborateurId } : {}),
  });

  if (error) {
    console.error("Erreur de réservation:", error.code);
    return {
      success: false,
      error: error.message.includes("SLOT_UNAVAILABLE")
        ? t("reservation.erreurs.creneauPris")
        : t("reservation.erreurs.nonConfirmee"),
    };
  }

  return { success: true, appointmentId: data };
}

/** Liste d'attente : le client est prévenu par le commerce si une place se libère ce jour-là. */
const attenteSchema = reservationSchema.omit({ heure: true });

export async function rejoindreListeAttente(input: {
  slug: string;
  serviceId: string;
  date: string;
  clientNom: string;
  clientTelephone: string;
  collaborateurId?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  const t = obtenirTraducteur();
  if (await limiteAtteinte(`attente:${ipClient()}`, 5, 10 * 60_000)) {
    return { success: false, error: t("reservation.erreurs.tropDeTentatives") };
  }
  const v = attenteSchema.safeParse(input);
  if (!v.success) return { success: false, error: t(v.error.issues[0]?.message ?? "reservation.infosInvalides") };

  const { error } = await createClient().rpc("rejoindre_liste_attente", {
    p_slug: v.data.slug,
    p_service_id: v.data.serviceId,
    p_date: v.data.date,
    p_client_nom: v.data.clientNom,
    p_client_telephone: v.data.clientTelephone,
    ...(v.data.collaborateurId ? { p_collaborateur_id: v.data.collaborateurId } : {}),
  });
  if (error) {
    console.error("Inscription en liste d'attente impossible:", error.code);
    return {
      success: false,
      error: error.message.includes("LISTE_PLEINE") ? t("attente.erreurs.pleine") : t("attente.erreurs.generique"),
    };
  }
  return { success: true };
}
