"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { cancellationTokenSchema } from "@/lib/validation";
import { ipClient, limiteAtteinte } from "@/lib/rate-limit";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

type Resultat = { success: true } | { success: false; error: string };

/** Messages traduits dans la langue du visiteur (cookie ou navigateur). */
const t = (cle: string) => obtenirTraducteur()(cle);
const msgTrop = () => t("reservation.erreurs.tropDeTentatives");
const jourSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const heureSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export type CreneauDeplacement = { heure: string; disponible: boolean };

export async function chargerCreneauxDeplacement(
  token: string,
  date: string,
): Promise<{ success: boolean; creneaux: CreneauDeplacement[] }> {
  const jeton = cancellationTokenSchema.safeParse(token);
  const d = jourSchema.safeParse(date);
  if (!jeton.success || !d.success) return { success: false, creneaux: [] };

  const { data, error } = await createClient().rpc("lister_creneaux_deplacement", {
    p_token: jeton.data,
    p_date: d.data,
  });
  if (error) {
    console.error("Créneaux de déplacement indisponibles:", error.code);
    return { success: false, creneaux: [] };
  }
  return { success: true, creneaux: (data ?? []) as CreneauDeplacement[] };
}

export async function deplacerReservation(token: string, date: string, heure: string): Promise<Resultat> {
  if (await limiteAtteinte(`deplacement:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: msgTrop() };
  const jeton = cancellationTokenSchema.safeParse(token);
  if (!jeton.success || !jourSchema.safeParse(date).success || !heureSchema.safeParse(heure).success) {
    return { success: false, error: t("rendezVousClient.erreurs.creneauInvalide") };
  }

  const { error } = await createClient().rpc("deplacer_reservation_publique", {
    p_token: jeton.data,
    p_date: date,
    p_heure: heure,
  });
  if (error) {
    if (error.message.includes("SLOT_UNAVAILABLE")) {
      return { success: false, error: t("rendezVousClient.erreurs.creneauPris") };
    }
    if (error.message.includes("RDV_NON_MODIFIABLE")) {
      return { success: false, error: t("rendezVousClient.erreurs.nonModifiable") };
    }
    console.error("Déplacement impossible:", error.code);
    return { success: false, error: t("rendezVousClient.erreurs.deplacement") };
  }
  return { success: true };
}

export async function annulerReservation(token: string): Promise<Resultat> {
  if (await limiteAtteinte(`annulation:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: msgTrop() };
  const jeton = cancellationTokenSchema.safeParse(token);
  if (!jeton.success) return { success: false, error: t("rendezVousClient.erreurs.lienInvalide") };

  const { data, error } = await createClient().rpc("annuler_reservation_publique", { p_token: jeton.data });
  if (error) {
    console.error("Annulation impossible:", error.code);
    return { success: false, error: t("rendezVousClient.erreurs.annulationIndisponible") };
  }
  if (!data) return { success: false, error: t("rendezVousClient.erreurs.plusAnnulable") };
  return { success: true };
}

const avisSchema = z.object({
  note: z.number().int().min(1, "rendezVousClient.erreurs.choisirNote").max(5),
  commentaire: z.string().trim().max(600, "rendezVousClient.erreurs.commentaireLong"),
});

export async function envoyerAvis(
  token: string,
  note: number,
  commentaire: string,
): Promise<{ success: true; lienGoogle: string | null } | { success: false; error: string }> {
  if (await limiteAtteinte(`avis:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: msgTrop() };
  const jeton = cancellationTokenSchema.safeParse(token);
  const v = avisSchema.safeParse({ note, commentaire });
  if (!jeton.success) return { success: false, error: t("rendezVousClient.erreurs.lienInvalide") };
  if (!v.success)
    return { success: false, error: t(v.error.issues[0]?.message ?? "rendezVousClient.erreurs.avisInvalide") };

  const { data, error } = await createClient().rpc("laisser_avis", {
    p_token: jeton.data,
    p_note: v.data.note,
    p_commentaire: v.data.commentaire,
  });
  if (error) {
    if (error.message.includes("AVIS_IMPOSSIBLE")) {
      return { success: false, error: t("rendezVousClient.erreurs.avisImpossible") };
    }
    console.error("Avis non enregistré:", error.code);
    return { success: false, error: t("rendezVousClient.erreurs.avisNonEnregistre") };
  }
  return { success: true, lienGoogle: typeof data === "string" && data.startsWith("https://") ? data : null };
}
