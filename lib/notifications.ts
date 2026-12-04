"use server";

import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";
import { FUSEAU_DEFAUT, heureLocale, jourLocal, formaterJour } from "@/lib/fuseau";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";

export type Notification = {
  id: string;
    type: "reservation" | "annulation" | "deplacement" | "attente";
  message: string;
  detail: string;
  /** Jour du rendez-vous (pour ouvrir l'agenda au bon endroit). */
  jour: string;
    date: string;
  nonLue: boolean;
  /** Page à ouvrir (par défaut : l'agenda du jour). */
  lien?: string;
};

const FENETRE_JOURS = 14;

type Ligne = {
  id: string;
  client_nom: string;
  date_heure: string;
  created_at: string;
  source: string | null;
  statut: string;
  annule_le: string | null;
  annule_par: string | null;
  deplace_le?: string | null;
  services: { nom: string } | { nom: string }[] | null;
};

/**
 * Notifications du professionnel : réservations en ligne et annulations par les clients
 * des 14 derniers jours. « Non lue » = postérieure à la dernière ouverture de la cloche.
 */
export async function chargerNotifications(): Promise<{ notifications: Notification[]; nonLues: number }> {
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
  const business = await obtenirBusiness();
  if (!business) return { notifications: [], nonLues: 0 };

  const depuis = new Date(Date.now() - FENETRE_JOURS * 86_400_000).toISOString();
  const { data } = await createClient()
    .from("appointments")
    .select("id, client_nom, date_heure, created_at, source, statut, annule_le, annule_par, deplace_le, services(nom)")
    .eq("business_id", business.id)
    .or(
      `and(source.eq.en_ligne,created_at.gte."${depuis}"),and(annule_par.eq.client,annule_le.gte."${depuis}"),deplace_le.gte."${depuis}"`,
    )
    .order("created_at", { ascending: false })
    .limit(40);

  const fuseau = business.fuseau_horaire || FUSEAU_DEFAUT;
  const vuesLe = business.notifications_vues_le ?? null;
  const notifications: Notification[] = [];

  for (const r of (data ?? []) as unknown as Ligne[]) {
    const service = Array.isArray(r.services) ? r.services[0]?.nom : r.services?.nom;
    const debut = new Date(r.date_heure);
    const jour = jourLocal(debut, fuseau);
    const quand = t("cadre.notifications.jourA", {
      jour: formaterJour(jour, { weekday: "short", day: "numeric", month: "short" }, locale),
      heure: heureLocale(debut, fuseau),
    });
    const detail = service ? `${service} · ${quand}` : quand;

    if (r.source === "en_ligne" && r.created_at >= depuis) {
      notifications.push({
        id: `r-${r.id}`,
        type: "reservation",
        message: t("cadre.notifications.nouvelleReservation", { nom: r.client_nom }),
        detail,
        jour,
        date: r.created_at,
        nonLue: !vuesLe || r.created_at > vuesLe,
      });
    }
    if (r.deplace_le && r.deplace_le >= depuis && r.statut === "confirme") {
      notifications.push({
        id: `d-${r.id}`,
        type: "deplacement",
        message: t("cadre.notifications.deplace", { nom: r.client_nom }),
        detail: t("cadre.notifications.nouveauCreneau", { detail }),
        jour,
        date: r.deplace_le,
        nonLue: !vuesLe || r.deplace_le > vuesLe,
      });
    }
    if (r.annule_par === "client" && r.annule_le && r.annule_le >= depuis) {
      notifications.push({
        id: `a-${r.id}`,
        type: "annulation",
        message: t("cadre.notifications.annulation", { nom: r.client_nom }),
        detail,
        jour,
        date: r.annule_le,
        nonLue: !vuesLe || r.annule_le > vuesLe,
      });
    }
  }

    // Inscriptions en liste d'attente (absentes tant que la migration 202612070001 n'est pas exécutée).
  const { data: attente } = await createClient()
    .from("liste_attente")
    .select("id, client_nom, jour, created_at")
    .eq("business_id", business.id)
    .eq("statut", "en_attente")
    .gte("created_at", depuis)
    .order("created_at", { ascending: false })
    .limit(20);
  for (const a of (attente ?? []) as { id: string; client_nom: string; jour: string; created_at: string }[]) {
    notifications.push({
      id: `w-${a.id}`,
      type: "attente",
      message: t("cadre.notifications.attente", { nom: a.client_nom }),
      detail: formaterJour(a.jour, { weekday: "short", day: "numeric", month: "short" }, locale),
      jour: a.jour,
      date: a.created_at,
      nonLue: !vuesLe || a.created_at > vuesLe,
      lien: "/dashboard/attente",
    });
  }

  notifications.sort((a, b) => (a.date < b.date ? 1 : -1));
  const liste = notifications.slice(0, 20);
  return { notifications: liste, nonLues: liste.filter((n) => n.nonLue).length };
}

/** Marque toutes les notifications comme lues (ouverture de la cloche). */
export async function marquerNotificationsVues(): Promise<void> {
  const business = await obtenirBusiness();
  if (!business) return;
  await createClient()
    .from("businesses")
    .update({ notifications_vues_le: new Date().toISOString() })
    .eq("id", business.id);
}
