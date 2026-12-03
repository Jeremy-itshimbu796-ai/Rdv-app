import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { cancellationTokenSchema } from "@/lib/validation";
import { FUSEAU_DEFAUT, jourLocal } from "@/lib/fuseau";
import { GestionRendezVous } from "./gestion";
import { CommentVenir } from "@/components/CommentVenir";
import "../../[slug]/booking.css";
import "./gestion.css";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";

export function generateMetadata(): Metadata {
  return { title: obtenirTraducteur()("rendezVousClient.titrePage"), robots: { index: false, follow: false } };
}

type Gestion = {
  business_nom: string;
  slug: string;
  fuseau_horaire: string | null;
  service_nom: string | null;
  date_heure: string;
  duree_minutes: number;
  statut: string;
  delai_heures: number;
  modifiable: boolean;
  avis_possible: boolean;
  avis_note: number | null;
  telephone?: string | null;
  adresse?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  indications?: string | null;
  commune?: string | null;
  ville?: string | null;
};

/**
 * Page de gestion du rendez-vous, ouverte depuis le lien unique reçu sur WhatsApp :
 * déplacer, annuler, ou laisser un avis après la visite.
 */
export default async function RendezVousClientPage({ params }: { params: { token: string } }) {
  const validation = cancellationTokenSchema.safeParse(params.token);
  if (!validation.success) notFound();

  const { data, error } = await createClient().rpc("obtenir_gestion_rdv", { p_token: validation.data });
  const rdv = (data as Gestion[] | null)?.[0];
  if (error || !rdv) notFound();

  const fuseau = rdv.fuseau_horaire || FUSEAU_DEFAUT;
  const debut = new Date(rdv.date_heure);
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const quand = new Intl.DateTimeFormat(localeIntl(langue), {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: fuseau,
  }).format(debut);

  return (
    <main className="booking-shell gestion-shell">
      <div className="anim-entree">
        <header className="booking-header gestion-entete">
          <span className="eyebrow">{t("rendezVousClient.pastille")}</span>
          <h1>{rdv.business_nom}</h1>
        </header>

        <GestionRendezVous
          token={validation.data}
          slug={rdv.slug}
          serviceNom={rdv.service_nom}
          quand={quand}
          jourActuel={jourLocal(debut, fuseau)}
          aujourdhui={jourLocal(new Date(), fuseau)}
          statut={rdv.statut}
          estPasse={debut <= new Date()}
          modifiable={rdv.modifiable}
          delaiHeures={rdv.delai_heures}
          avisPossible={rdv.avis_possible}
          avisNote={rdv.avis_note}
        />

        {rdv.statut === "confirme" && debut > new Date() && (
          <CommentVenir
            compact
            infos={{
              nom: rdv.business_nom,
              telephone: rdv.telephone,
              adresse: rdv.adresse,
              commune: rdv.commune,
              ville: rdv.ville,
              indications: rdv.indications,
              latitude: rdv.latitude,
              longitude: rdv.longitude,
            }}
          />
        )}
      </div>
    </main>
  );
}
