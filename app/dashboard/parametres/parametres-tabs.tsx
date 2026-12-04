"use client";

import { useState } from "react";
import { BusinessForm } from "./business-form";
import { ScheduleForm } from "./schedule-form";
import { ImageUploadField } from "./image-upload";
import { ShareLink } from "@/components/ShareLink";
import { AlertesForm } from "./alertes-form";
import { ReglagesReservationForm } from "./reglages-reservation-form";
import { CalendrierGoogle } from "./calendrier-google";
import { LocalisationForm } from "./localisation-form";
import { FideliteForm } from "./fidelite-form";
import type { ActionResult } from "@/lib/action-result";
import { useT } from "@/components/i18n/LangueProvider";

const ONGLETS = [
  { id: "identite" },
  { id: "visuel" },
  { id: "horaires" },
  { id: "localisation" },
  { id: "lien" },
  { id: "reservation" },
  { id: "fidelite" },
  { id: "notifications" },
  { id: "calendrier" },
] as const;

type OngletId = (typeof ONGLETS)[number]["id"];

export function ParametresTabs({
  business,
  equipe,
  jours,
  horaires,
  mettreAJourBusiness,
  mettreAJourHoraires,
  mettreAJourImageBusiness,
}: {
  business: {
    id: string;
    slug: string;
    nom: string;
    telephone: string;
    adresse: string | null;
    description: string | null;
    logo_url: string | null;
    banniere_url: string | null;
    alertes_whatsapp?: boolean;
    avis_actifs?: boolean;
    lien_avis_google?: string | null;
    delai_modification_heures?: number;
    calendrier_token?: string | null;
    fuseau_horaire?: string;
    latitude?: number | null;
    longitude?: number | null;
    indications?: string | null;
    commune?: string | null;
    ville?: string | null;
    photo_devanture_url?: string | null;
    pays?: string;
    fidelite_active?: boolean;
    fidelite_seuil?: number;
    fidelite_recompense?: string | null;
    relance_jours?: number;
  };
  equipe: { id: string; nom: string }[];
  jours: readonly string[];
  horaires: { ferme: boolean; heure_ouverture: string; heure_fermeture: string }[];
  mettreAJourBusiness: (formData: FormData) => Promise<ActionResult>;
  mettreAJourHoraires: (formData: FormData) => Promise<ActionResult>;
  mettreAJourImageBusiness: (kind: "logo" | "banniere" | "devanture", url: string) => Promise<ActionResult>;
}) {
  const t = useT();
  const [onglet, setOnglet] = useState<OngletId>("identite");

  return (
    <div>
      <div className="dash-tabs" role="tablist">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={onglet === o.id}
            className={`dash-tab ${onglet === o.id ? "dash-tab-active" : ""}`}
            onClick={() => setOnglet(o.id)}
          >
            {t(`parametres.onglets.${o.id}`)}
          </button>
        ))}
      </div>

      {onglet === "identite" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.infosGenerales")}</h2>
          <BusinessForm business={business} action={mettreAJourBusiness} />
        </div>
      )}

      {onglet === "visuel" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.onglets.visuel")}</h2>
          <p className="dash-card-subtitle">{t("parametres.visuelSousTitre")}</p>
          <ImageUploadField
            businessId={business.id}
            kind="logo"
            label={t("parametres.logo")}
            hint={t("parametres.logoAide")}
            currentUrl={business.logo_url}
            aspect="rond"
            updateAction={mettreAJourImageBusiness}
          />
          <ImageUploadField
            businessId={business.id}
            kind="banniere"
            label={t("parametres.banniere")}
            hint={t("parametres.banniereAide")}
            currentUrl={business.banniere_url}
            aspect="large"
            updateAction={mettreAJourImageBusiness}
          />
        </div>
      )}

      {onglet === "horaires" && (
        <div className="dash-card">
          <h2 className="dash-card-title dash-card-title-spaced">{t("parametres.horairesOuverture")}</h2>
          <ScheduleForm jours={jours} horaires={horaires} action={mettreAJourHoraires} />
        </div>
      )}

      {onglet === "lien" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.votrePage")}</h2>
          <p className="dash-card-subtitle">{t("parametres.partagezLien")}</p>
          <ShareLink slug={business.slug} />
          <p className="dash-card-subtitle partager-renvoi">
            {t("parametres.besoinAffiche")}{" "}
            <a href="/dashboard/partager" className="dash-link">
              {t("parametres.creerAffiche")}
            </a>
          </p>
        </div>
      )}

      {onglet === "reservation" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.reservationAvis")}</h2>
          <ReglagesReservationForm
            avisActifs={business.avis_actifs ?? true}
            lienAvisGoogle={business.lien_avis_google ?? ""}
            delaiModificationHeures={business.delai_modification_heures ?? 2}
          />
        </div>
      )}

      {onglet === "fidelite" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("fidelite.reglages.titre")}</h2>
          <p className="dash-card-subtitle">{t("fidelite.reglages.sousTitre")}</p>
          <FideliteForm
            active={business.fidelite_active ?? false}
            seuil={business.fidelite_seuil ?? 10}
            recompense={business.fidelite_recompense ?? ""}
            relanceJours={business.relance_jours ?? 60}
          />
        </div>
      )}

      {onglet === "localisation" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.localisation")}</h2>
          <p className="dash-card-subtitle">{t("parametres.localisationSousTitre")}</p>
          <LocalisationForm
            businessId={business.id}
            initial={{
              ville: business.ville ?? "",
              commune: business.commune ?? "",
              indications: business.indications ?? "",
              latitude: business.latitude ?? null,
              longitude: business.longitude ?? null,
              fuseau: business.fuseau_horaire ?? "Africa/Kinshasa",
              pays: business.pays ?? "CD",
              photoDevanture: business.photo_devanture_url ?? null,
            }}
            mettreAJourImageBusiness={mettreAJourImageBusiness}
          />
        </div>
      )}

      {onglet === "calendrier" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.googleAgenda")}</h2>
          <CalendrierGoogle jeton={business.calendrier_token ?? null} equipe={equipe} />
        </div>
      )}

      {onglet === "notifications" && (
        <div className="dash-card">
          <h2 className="dash-card-title">{t("parametres.notifications")}</h2>
          <AlertesForm actif={business.alertes_whatsapp ?? true} telephone={business.telephone} />
        </div>
      )}
    </div>
  );
}
