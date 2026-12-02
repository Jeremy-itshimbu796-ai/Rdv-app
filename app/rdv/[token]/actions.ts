"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { cancellationTokenSchema } from "@/lib/validation";
import { ipClient, limiteAtteinte } from "@/lib/rate-limit";

type Resultat = { success: true } | { success: false; error: string };

const MSG_TROP = "Trop de tentatives. Réessayez dans quelques minutes.";
const jourSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const heureSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export type CreneauDeplacement = { heure: string; disponible: boolean };

export async function chargerCreneauxDeplacement(
  token: string,
  date: string,
): Promise<{ success: boolean; creneaux: CreneauDeplacement[] }> {
  const t = cancellationTokenSchema.safeParse(token);
  const d = jourSchema.safeParse(date);
  if (!t.success || !d.success) return { success: false, creneaux: [] };

  const { data, error } = await createClient().rpc("lister_creneaux_deplacement", {
    p_token: t.data,
    p_date: d.data,
  });
  if (error) {
    console.error("Créneaux de déplacement indisponibles:", error.code);
    return { success: false, creneaux: [] };
  }
  return { success: true, creneaux: (data ?? []) as CreneauDeplacement[] };
}

export async function deplacerReservation(token: string, date: string, heure: string): Promise<Resultat> {
  if (await limiteAtteinte(`deplacement:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: MSG_TROP };
  const t = cancellationTokenSchema.safeParse(token);
  if (!t.success || !jourSchema.safeParse(date).success || !heureSchema.safeParse(heure).success) {
    return { success: false, error: "Ce créneau n'est pas valide." };
  }

  const { error } = await createClient().rpc("deplacer_reservation_publique", {
    p_token: t.data,
    p_date: date,
    p_heure: heure,
  });
  if (error) {
    if (error.message.includes("SLOT_UNAVAILABLE")) {
      return { success: false, error: "Ce créneau vient d'être pris. Choisissez-en un autre." };
    }
    if (error.message.includes("RDV_NON_MODIFIABLE")) {
      return { success: false, error: "Ce rendez-vous ne peut plus être déplacé en ligne. Contactez le commerce." };
    }
    console.error("Déplacement impossible:", error.code);
    return { success: false, error: "Le déplacement n'a pas pu être enregistré. Veuillez réessayer." };
  }
  return { success: true };
}

export async function annulerReservation(token: string): Promise<Resultat> {
  if (await limiteAtteinte(`annulation:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: MSG_TROP };
  const t = cancellationTokenSchema.safeParse(token);
  if (!t.success) return { success: false, error: "Ce lien n'est pas valide." };

  const { data, error } = await createClient().rpc("annuler_reservation_publique", { p_token: t.data });
  if (error) {
    console.error("Annulation impossible:", error.code);
    return { success: false, error: "L'annulation est temporairement indisponible. Veuillez réessayer." };
  }
  if (!data) return { success: false, error: "Ce rendez-vous ne peut plus être annulé." };
  return { success: true };
}

const avisSchema = z.object({
  note: z.number().int().min(1, "Choisissez une note.").max(5),
  commentaire: z.string().trim().max(600, "600 caractères maximum."),
});

export async function envoyerAvis(
  token: string,
  note: number,
  commentaire: string,
): Promise<{ success: true; lienGoogle: string | null } | { success: false; error: string }> {
  if (await limiteAtteinte(`avis:${ipClient()}`, 10, 10 * 60_000)) return { success: false, error: MSG_TROP };
  const t = cancellationTokenSchema.safeParse(token);
  const v = avisSchema.safeParse({ note, commentaire });
  if (!t.success) return { success: false, error: "Ce lien n'est pas valide." };
  if (!v.success) return { success: false, error: v.error.issues[0]?.message ?? "Avis invalide." };

  const { data, error } = await createClient().rpc("laisser_avis", {
    p_token: t.data,
    p_note: v.data.note,
    p_commentaire: v.data.commentaire,
  });
  if (error) {
    if (error.message.includes("AVIS_IMPOSSIBLE")) {
      return { success: false, error: "Il n'est plus possible de laisser un avis pour ce rendez-vous." };
    }
    console.error("Avis non enregistré:", error.code);
    return { success: false, error: "Votre avis n'a pas pu être enregistré. Veuillez réessayer." };
  }
  return { success: true, lienGoogle: typeof data === "string" && data.startsWith("https://") ? data : null };
}
