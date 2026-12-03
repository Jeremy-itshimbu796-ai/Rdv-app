"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import type { ActionResult } from "@/lib/action-result";
import { VILLES_RDC, codePlus, fuseauSuggere, type Position } from "@/lib/localisation";
import { decalageUtc, drapeau, fuseauDuPays, paysTries, trouverPays } from "@/lib/pays";
import { enregistrerLocalisation } from "./localisation-actions";
import { ImageUploadField } from "./image-upload";
import { useLangue, useT } from "@/components/i18n/LangueProvider";

// La carte n'existe que dans le navigateur (Leaflet utilise window).
const Carte = dynamic(() => import("@/components/Carte"), {
  ssr: false,
  loading: () => <div className="carte carte-chargement" style={{ blockSize: 280 }} aria-hidden="true" />,
});

export function LocalisationForm({
  businessId,
  initial,
  mettreAJourImageBusiness,
}: {
  businessId: string;
  initial: {
    ville: string;
    commune: string;
    indications: string;
    latitude: number | null;
    longitude: number | null;
    fuseau: string;
    pays: string;
    photoDevanture: string | null;
  };
  mettreAJourImageBusiness: (kind: "logo" | "banniere" | "devanture", url: string) => Promise<ActionResult>;
}) {
  const t = useT();
  const langue = useLangue();
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  const [ville, setVille] = useState(initial.ville);
  const [commune, setCommune] = useState(initial.commune);
  const [indications, setIndications] = useState(initial.indications);
  const [position, setPosition] = useState<Position | null>(
    initial.latitude !== null && initial.longitude !== null
      ? { latitude: initial.latitude, longitude: initial.longitude }
      : null,
  );
  const [pays, setPays] = useState(trouverPays(initial.pays).code);
  const [fuseau, setFuseau] = useState(fuseauDuPays(initial.pays, initial.fuseau));
  const infosPays = trouverPays(pays);
  const listePays = paysTries(langue);
  const villes = pays === "CD" ? VILLES_RDC : [infosPays.ville];
  const [localisationEnCours, setLocalisationEnCours] = useState(false);
  const [precision, setPrecision] = useState<number | null>(null);

  // Seule la RDC a deux fuseaux : on suggère le bon selon la position (est/ouest).
  const suggestion = pays === "CD" && position ? fuseauSuggere(position.longitude) : null;

  function utiliserMaPosition() {
    if (!("geolocation" in navigator)) {
      setErreur(t("parametres.loc.pasDeGeoloc"));
      return;
    }
    setErreur(null);
    setLocalisationEnCours(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocalisationEnCours(false);
        setPosition({ latitude: p.coords.latitude, longitude: p.coords.longitude });
        setPrecision(Math.round(p.coords.accuracy));
      },
      (e) => {
        setLocalisationEnCours(false);
        setErreur(e.code === e.PERMISSION_DENIED ? t("parametres.loc.refusee") : t("parametres.loc.introuvable"));
      },
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
    );
  }

  function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    startTransition(async () => {
      const r = await enregistrerLocalisation({
        ville,
        commune,
        indications,
        latitude: position?.latitude ?? null,
        longitude: position?.longitude ?? null,
        fuseau,
        pays,
      });
      if (!r.success) {
        setErreur(r.error);
        return;
      }
      showToast("success", t("parametres.loc.enregistree"));
    });
  }

  return (
    <form onSubmit={enregistrer} className="localisation-form">
      {erreur && (
        <p className="form-error" role="alert">
          {erreur}
        </p>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="loc-pays">
          {t("parametres.loc.pays")}
        </label>
        <select
          id="loc-pays"
          className="form-input"
          value={pays}
          onChange={(e) => {
            setPays(e.target.value);
            setFuseau(trouverPays(e.target.value).fuseaux[0].valeur);
          }}
        >
          {listePays.map((x) => (
            <option key={x.code} value={x.code}>
              {drapeau(x.code)} {x.nom} ({x.indicatif})
            </option>
          ))}
        </select>
      </div>

      <div className="rdv-ligne">
        <div className="form-group">
          <label className="form-label" htmlFor="loc-ville">
            {t("parametres.loc.ville")}
          </label>
          <input
            id="loc-ville"
            className="form-input"
            list="loc-villes"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            maxLength={80}
            placeholder={infosPays.ville}
          />
          <datalist id="loc-villes">
            {villes.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="loc-commune">
            {t("parametres.loc.commune")}
          </label>
          <input
            id="loc-commune"
            className="form-input"
            value={commune}
            onChange={(e) => setCommune(e.target.value)}
            maxLength={80}
            placeholder={t("parametres.loc.communePlaceholder")}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-indications">
          {t("parametres.loc.commentTrouver")}
        </label>
        <textarea
          id="loc-indications"
          className="form-input form-textarea"
          rows={3}
          maxLength={300}
          value={indications}
          onChange={(e) => setIndications(e.target.value)}
          placeholder={t("parametres.loc.indicationsPlaceholder")}
        />
        <p className="image-upload-hint">{t("parametres.loc.reperes")}</p>
      </div>

      <fieldset className="rdv-fieldset">
        <legend className="form-label">{t("parametres.loc.position")}</legend>
        <div className="localisation-actions-position">
          <button type="button" className="dash-btn" onClick={utiliserMaPosition} disabled={localisationEnCours}>
            {localisationEnCours ? t("parametres.loc.enCours") : t("parametres.loc.utiliserPosition")}
          </button>
          {position && (
            <button
              type="button"
              className="dash-btn-text"
              onClick={() => {
                setPosition(null);
                setPrecision(null);
              }}
            >
              {t("parametres.loc.effacer")}
            </button>
          )}
        </div>
        <p className="image-upload-hint">{t("parametres.loc.pasSurPlace")}</p>
        <Carte
          position={position}
          onChange={(p) => {
            setPosition(p);
            setPrecision(null);
          }}
          hauteur={280}
          centreDefaut={infosPays.centre}
          libelle={t("parametres.loc.carte")}
        />
        {position && (
          <p className="localisation-coordonnees">
            {t("parametres.loc.codePlus")}{" "}
            <strong className="mono">{codePlus(position.latitude, position.longitude)}</strong>
            {precision !== null && <span>{t("parametres.loc.precision", { m: precision })}</span>}
            {precision !== null && precision > 100 && (
              <span className="localisation-alerte">{t("parametres.loc.peuPrecise")}</span>
            )}
          </p>
        )}
      </fieldset>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-fuseau">
          {t("parametres.loc.fuseau")}
        </label>
        <select
          id="loc-fuseau"
          className="form-input"
          value={fuseau}
          onChange={(e) => setFuseau(e.target.value)}
          disabled={infosPays.fuseaux.length === 1}
        >
          {infosPays.fuseaux.map((f) => (
            <option key={f.valeur} value={f.valeur}>
              {f.valeur === "Africa/Lubumbashi"
                ? t("parametres.loc.rdcEst")
                : f.valeur === "Africa/Kinshasa" && pays === "CD"
                  ? t("parametres.loc.rdcOuest")
                  : infosPays.ville}{" "}
              ({decalageUtc(f.valeur)})
            </option>
          ))}
        </select>
        {suggestion && suggestion !== fuseau && (
          <p className="localisation-suggestion" role="status">
            {t("parametres.loc.suggestion")}{" "}
            <strong>
              {suggestion === "Africa/Lubumbashi"
                ? t("parametres.loc.suggestionEst")
                : t("parametres.loc.suggestionOuest")}
            </strong>
            .{" "}
            <button type="button" className="dash-btn-text" onClick={() => setFuseau(suggestion)}>
              {t("parametres.loc.appliquer")}
            </button>
          </p>
        )}
        <p className="image-upload-hint">
          {t("parametres.loc.fuseauAide")}
          {infosPays.fuseaux.length > 1 && t("parametres.loc.fuseauDecalage")}
        </p>
      </div>

      <PendingButton pending={pending} pendingLabel={t("parametres.enregistrement")}>
        {t("parametres.loc.enregistrer")}
      </PendingButton>

      <div className="localisation-photo">
        <ImageUploadField
          businessId={businessId}
          kind="devanture"
          label={t("parametres.loc.devanture")}
          hint={t("parametres.loc.devantureAide")}
          currentUrl={initial.photoDevanture}
          aspect="large"
          updateAction={mettreAJourImageBusiness}
        />
      </div>
    </form>
  );
}
