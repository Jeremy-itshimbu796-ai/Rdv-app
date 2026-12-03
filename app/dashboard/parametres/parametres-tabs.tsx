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
import type { ActionResult } from "@/lib/action-result";

const ONGLETS = [
  { id: "identite", label: "Identité" },
  { id: "visuel", label: "Identité visuelle" },
  { id: "horaires", label: "Horaires" },
  { id: "localisation", label: "Localisation" },
  { id: "lien", label: "Lien public" },
  { id: "reservation", label: "Réservation & avis" },
  { id: "notifications", label: "Notifications" },
  { id: "calendrier", label: "Agenda Google" },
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
  };
  equipe: { id: string; nom: string }[];
  jours: readonly string[];
  horaires: { ferme: boolean; heure_ouverture: string; heure_fermeture: string }[];
  mettreAJourBusiness: (formData: FormData) => Promise<ActionResult>;
  mettreAJourHoraires: (formData: FormData) => Promise<ActionResult>;
  mettreAJourImageBusiness: (kind: "logo" | "banniere" | "devanture", url: string) => Promise<ActionResult>;
}) {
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
            {o.label}
          </button>
        ))}
      </div>

      {onglet === "identite" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Informations générales</h2>
          <BusinessForm business={business} action={mettreAJourBusiness} />
        </div>
      )}

      {onglet === "visuel" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Identité visuelle</h2>
          <p className="dash-card-subtitle">Ces images apparaissent sur votre page de réservation publique.</p>
          <ImageUploadField
            businessId={business.id}
            kind="logo"
            label="Logo"
            hint="Format carré recommandé."
            currentUrl={business.logo_url}
            aspect="rond"
            updateAction={mettreAJourImageBusiness}
          />
          <ImageUploadField
            businessId={business.id}
            kind="banniere"
            label="Bannière"
            hint="Format recommandé : 1200x400px."
            currentUrl={business.banniere_url}
            aspect="large"
            updateAction={mettreAJourImageBusiness}
          />
        </div>
      )}

      {onglet === "horaires" && (
        <div className="dash-card">
          <h2 className="dash-card-title dash-card-title-spaced">Horaires d’ouverture</h2>
          <ScheduleForm jours={jours} horaires={horaires} action={mettreAJourHoraires} />
        </div>
      )}

      {onglet === "lien" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Votre page de réservation</h2>
          <p className="dash-card-subtitle">
            Partagez ce lien avec vos clients pour qu’ils puissent réserver en ligne.
          </p>
          <ShareLink slug={business.slug} />
          <p className="dash-card-subtitle partager-renvoi">
            Besoin d&apos;une affiche avec QR code pour votre boutique ?{" "}
            <a href="/dashboard/partager" className="dash-link">
              Créer mon affiche →
            </a>
          </p>
        </div>
      )}

      {onglet === "reservation" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Réservation &amp; avis</h2>
          <ReglagesReservationForm
            avisActifs={business.avis_actifs ?? true}
            lienAvisGoogle={business.lien_avis_google ?? ""}
            delaiModificationHeures={business.delai_modification_heures ?? 2}
          />
        </div>
      )}

      {onglet === "localisation" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Localisation</h2>
          <p className="dash-card-subtitle">
            Aidez vos clients à vous trouver, même sans adresse précise : position sur la carte, repères, photo de
            l&apos;entrée.
          </p>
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
          <h2 className="dash-card-title">Synchroniser avec Google Agenda</h2>
          <CalendrierGoogle jeton={business.calendrier_token ?? null} equipe={equipe} />
        </div>
      )}

      {onglet === "notifications" && (
        <div className="dash-card">
          <h2 className="dash-card-title">Notifications</h2>
          <AlertesForm actif={business.alertes_whatsapp ?? true} telephone={business.telephone} />
        </div>
      )}
    </div>
  );
}
