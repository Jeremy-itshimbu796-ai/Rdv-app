// Edge Function Supabase : envoi des confirmations et rappels WhatsApp.
// Appelée toutes les 15 minutes par pg_cron (voir supabase/cron/send-reminders.sql).
// Déploiement : supabase functions deploy send-reminders --no-verify-jwt
// L'accès est protégé par le secret partagé CRON_SECRET (en-tête x-cron-secret).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const metaToken = Deno.env.get("META_WHATSAPP_TOKEN");
const phoneNumberId = Deno.env.get("META_WHATSAPP_PHONE_NUMBER_ID");
const confirmationTemplate = Deno.env.get("META_WHATSAPP_CONFIRMATION_TEMPLATE") ?? "appointment_confirmation";
const reminderTemplate = Deno.env.get("META_WHATSAPP_REMINDER_TEMPLATE") ?? "appointment_reminder";
// Alerte au professionnel à chaque réservation en ligne (facultative : modèle Meta à faire approuver).
// Variables du modèle : 1 nom du client, 2 prestation, 3 date et heure, 4 numéro du client.
const alerteProTemplate = Deno.env.get("META_WHATSAPP_PRO_TEMPLATE");
// Demande d'avis après la visite (facultative). Variables : 1 prénom du client, 2 nom du commerce, 3 lien.
const avisTemplate = Deno.env.get("META_WHATSAPP_AVIS_TEMPLATE");
const appUrl = Deno.env.get("APP_URL");
const cronSecret = Deno.env.get("CRON_SECRET");

if (!supabaseUrl || !serviceRoleKey || !metaToken || !phoneNumberId || !appUrl || !cronSecret) {
  throw new Error("Configuration incomplète : SUPABASE_*, META_WHATSAPP_*, APP_URL et CRON_SECRET sont requis.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const FUSEAU_PAR_DEFAUT = "Africa/Kinshasa";
const LOT_MAX = 50;
const TENTATIVES_MAX = 3;

type Rappel = {
  id: string;
  appointment_id: string;
  type_rappel: "confirmation" | "24h" | "1h" | "alerte_pro" | "demande_avis";
  tentatives: number;
};

type RendezVous = {
  id: string;
  business_id: string;
  statut: string;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  cancellation_token: string;
  services: { nom: string } | null;
  businesses: {
    nom: string;
    fuseau_horaire: string | null;
    telephone: string | null;
    alertes_whatsapp: boolean | null;
  } | null;
};

type Issue = "sent" | "skipped";

/** Comparaison en temps constant du secret reçu. */
function secretValide(recu: string | null): boolean {
  if (!recu) return false;
  const a = new TextEncoder().encode(recu);
  const b = new TextEncoder().encode(cronSecret!);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Délai avant la prochaine tentative : 15 min, 1 h, puis 4 h. */
function prochaineTentative(tentatives: number): string | null {
  const minutes = [15, 60, 240][tentatives - 1];
  return minutes ? new Date(Date.now() + minutes * 60_000).toISOString() : null;
}

function formaterDate(iso: string, fuseau: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: fuseau }).format(
      new Date(iso),
    );
  } catch {
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: FUSEAU_PAR_DEFAUT,
    }).format(new Date(iso));
  }
}

async function marquer(rappel: Rappel, statut: Issue, extra: Record<string, unknown> = {}) {
  const { error } = await supabase
    .from("reminder_logs")
    .update({ statut, next_attempt_at: null, ...extra })
    .eq("id", rappel.id);
  if (error) throw error;
}

async function envoyerRappel(rappel: Rappel): Promise<Issue> {
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "id, business_id, statut, client_nom, client_telephone, date_heure, cancellation_token, services(nom), businesses(nom, fuseau_horaire, telephone, alertes_whatsapp)",
    )
    .eq("id", rappel.appointment_id)
    .maybeSingle();
  if (error) throw error;

  const rdv = data as RendezVous | null;

  const estDemandeAvis = rappel.type_rappel === "demande_avis";

  // Demande d'avis : seulement pour une visite terminée, et si le modèle Meta est configuré.
  if (estDemandeAvis) {
    if (!rdv || rdv.statut !== "termine") {
      await marquer(rappel, "skipped", { erreur: "Visite non terminée." });
      return "skipped";
    }
    if (!avisTemplate) {
      await marquer(rappel, "skipped", { erreur: "Modèle de demande d'avis non configuré." });
      return "skipped";
    }
  } else if (!rdv || rdv.statut !== "confirme" || new Date(rdv.date_heure) <= new Date()) {
    // Rendez-vous supprimé, annulé ou déjà passé : rien à envoyer.
    await marquer(rappel, "skipped", { erreur: "Rendez-vous annulé ou passé." });
    return "skipped";
  }

  // Commerce inaccessible (essai expiré, abonnement échu, suspendu) ou formule sans rappel automatique.
  const { data: formule, error: formuleError } = await supabase.rpc("formule_active", {
    p_business_id: rdv.business_id,
  });
  if (formuleError) throw formuleError;
  const estAlertePro = rappel.type_rappel === "alerte_pro";
  const autorise =
    rappel.type_rappel === "confirmation" || estAlertePro || estDemandeAvis
      ? formule !== null
      : formule === "pro" || formule === "trial";
  if (!autorise) {
    await marquer(rappel, "skipped", { erreur: `Non envoyé : formule ${formule ?? "inactive"}.` });
    return "skipped";
  }
  if (estAlertePro && (!alerteProTemplate || !rdv.businesses?.alertes_whatsapp || !rdv.businesses?.telephone)) {
    await marquer(rappel, "skipped", {
      erreur: alerteProTemplate ? "Alertes WhatsApp désactivées par le commerce." : "Modèle d'alerte non configuré.",
    });
    return "skipped";
  }

  const fuseau = rdv.businesses?.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const dateHeure = formaterDate(rdv.date_heure, fuseau);
  const lienAnnulation = `${appUrl!.replace(/\/$/, "")}/rdv/${rdv.cancellation_token}`;
  const prenom = rdv.client_nom.trim().split(/\s+/)[0] ?? rdv.client_nom;
  const parametres = estDemandeAvis
    ? [
        { type: "text", text: prenom },
        { type: "text", text: rdv.businesses?.nom ?? "votre commerce" },
        { type: "text", text: lienAnnulation },
      ]
    : estAlertePro
      ? [
          { type: "text", text: rdv.client_nom },
          { type: "text", text: rdv.services?.nom ?? "rendez-vous" },
          { type: "text", text: dateHeure },
          { type: "text", text: rdv.client_telephone },
        ]
      : [
          { type: "text", text: rdv.client_nom },
          { type: "text", text: rdv.services?.nom ?? "votre rendez-vous" },
          { type: "text", text: dateHeure },
          ...(rappel.type_rappel === "confirmation" ? [{ type: "text", text: lienAnnulation }] : []),
        ];
  const destinataire = estAlertePro ? rdv.businesses!.telephone! : rdv.client_telephone;
  const modele = estDemandeAvis
    ? avisTemplate!
    : estAlertePro
      ? alerteProTemplate!
      : rappel.type_rappel === "confirmation"
        ? confirmationTemplate
        : reminderTemplate;

  const reponse = await fetch(`https://graph.facebook.com/v22.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${metaToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: destinataire.replace(/^\+/, ""),
      type: "template",
      template: {
        name: modele,
        language: { code: "fr" },
        components: [{ type: "body", parameters: parametres }],
      },
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw new Error(`Meta ${reponse.status}: ${JSON.stringify(corps).slice(0, 500)}`);
  }

  await marquer(rappel, "sent", {
    tentatives: rappel.tentatives + 1,
    meta_message_id: corps?.messages?.[0]?.id ?? null,
    sent_at: new Date().toISOString(),
    erreur: null,
  });
  return "sent";
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return Response.json({ erreur: "Méthode non autorisée." }, { status: 405 });
  if (!secretValide(request.headers.get("x-cron-secret"))) {
    return Response.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  try {
    const { data: planifies, error: planifError } = await supabase.rpc("planifier_rappels");
    if (planifError) throw planifError;

    // Réservation atomique : deux exécutions simultanées ne prennent jamais le même rappel.
    const { data, error } = await supabase.rpc("reserver_rappels", { p_limite: LOT_MAX });
    if (error) throw error;
    const rappels = (data ?? []) as Rappel[];

    const resultats = await Promise.allSettled(rappels.map(envoyerRappel));

    let envoyes = 0;
    let ignores = 0;
    let echecs = 0;
    await Promise.all(
      resultats.map(async (resultat, index) => {
        const rappel = rappels[index];
        if (resultat.status === "fulfilled") {
          if (resultat.value === "sent") envoyes++;
          else ignores++;
          return;
        }
        echecs++;
        const tentatives = rappel.tentatives + 1;
        const message = String(resultat.reason instanceof Error ? resultat.reason.message : resultat.reason).slice(
          0,
          1_000,
        );
        console.error(
          `Rappel ${rappel.id} (${rappel.type_rappel}) échoué, tentative ${tentatives}/${TENTATIVES_MAX}: ${message}`,
        );
        const { error: logError } = await supabase
          .from("reminder_logs")
          .update({
            statut: "failed",
            tentatives,
            erreur: message,
            next_attempt_at: tentatives < TENTATIVES_MAX ? prochaineTentative(tentatives) : null,
          })
          .eq("id", rappel.id);
        if (logError) console.error(`Journalisation impossible pour le rappel ${rappel.id}:`, logError.message);
      }),
    );

    const bilan = { planifies: planifies ?? 0, traites: rappels.length, envoyes, ignores, echecs };
    console.log("send-reminders", JSON.stringify(bilan));
    return Response.json(bilan);
  } catch (error) {
    console.error("send-reminders : traitement impossible", error);
    return Response.json({ erreur: "Traitement des rappels impossible." }, { status: 500 });
  }
});
