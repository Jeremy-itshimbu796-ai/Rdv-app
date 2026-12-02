"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import type { ActionResult } from "@/lib/action-result";
import { FUSEAUX_RDC, VILLES_RDC, codePlus, fuseauSuggere, type Position } from "@/lib/localisation";
import { enregistrerLocalisation } from "./localisation-actions";
import { ImageUploadField } from "./image-upload";

// La carte n'existe que dans le navigateur (Leaflet utilise window).
const Carte = dynamic(() => import("@/components/Carte"), {
  ssr: false,
  loading: () => <div className="carte carte-chargement" style={{ blockSize: 280 }} aria-hidden="true" />,
});

type Fuseau = (typeof FUSEAUX_RDC)[number]["valeur"];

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
    photoDevanture: string | null;
  };
  mettreAJourImageBusiness: (kind: "logo" | "banniere" | "devanture", url: string) => Promise<ActionResult>;
}) {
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
  const [fuseau, setFuseau] = useState<Fuseau>(
    initial.fuseau === "Africa/Lubumbashi" ? "Africa/Lubumbashi" : "Africa/Kinshasa",
  );
  const [localisationEnCours, setLocalisationEnCours] = useState(false);
  const [precision, setPrecision] = useState<number | null>(null);

  const suggestion = position ? fuseauSuggere(position.longitude) : null;

  function utiliserMaPosition() {
    if (!("geolocation" in navigator)) {
      setErreur("Votre téléphone ne permet pas la localisation. Placez le repère sur la carte.");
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
        setErreur(
          e.code === e.PERMISSION_DENIED
            ? "Vous avez refusé la localisation. Autorisez-la dans votre navigateur, ou touchez la carte à l'endroit de votre commerce."
            : "Position introuvable pour l'instant. Réessayez à l'extérieur, ou touchez la carte à l'endroit de votre commerce.",
        );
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
      });
      if (!r.success) {
        setErreur(r.error);
        return;
      }
      showToast("success", "Localisation enregistrée : vos clients trouveront l'itinéraire sur votre page.");
    });
  }

  return (
    <form onSubmit={enregistrer} className="localisation-form">
      {erreur && (
        <p className="form-error" role="alert">
          {erreur}
        </p>
      )}

      <div className="rdv-ligne">
        <div className="form-group">
          <label className="form-label" htmlFor="loc-ville">
            Ville
          </label>
          <input
            id="loc-ville"
            className="form-input"
            list="loc-villes"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            maxLength={80}
            placeholder="Lubumbashi"
          />
          <datalist id="loc-villes">
            {VILLES_RDC.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="loc-commune">
            Commune ou quartier
          </label>
          <input
            id="loc-commune"
            className="form-input"
            value={commune}
            onChange={(e) => setCommune(e.target.value)}
            maxLength={80}
            placeholder="Ex. : Kampemba, Golf, Bel-Air…"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-indications">
          Comment nous trouver
        </label>
        <textarea
          id="loc-indications"
          className="form-input form-textarea"
          rows={3}
          maxLength={300}
          value={indications}
          onChange={(e) => setIndications(e.target.value)}
          placeholder="Ex. : avenue Lumumba, en face de la station-service, portail bleu à côté de la pharmacie."
        />
        <p className="image-upload-hint">Des repères que tout le monde connaît : église, école, station, marché…</p>
      </div>

      <fieldset className="rdv-fieldset">
        <legend className="form-label">Position sur la carte</legend>
        <div className="localisation-actions-position">
          <button type="button" className="dash-btn" onClick={utiliserMaPosition} disabled={localisationEnCours}>
            {localisationEnCours ? "Localisation…" : "📍 Je suis dans mon commerce : utiliser ma position"}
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
              Effacer la position
            </button>
          )}
        </div>
        <p className="image-upload-hint">
          Pas sur place ? Touchez la carte à l&apos;endroit exact, puis déplacez le repère si besoin.
        </p>
        <Carte
          position={position}
          onChange={(p) => {
            setPosition(p);
            setPrecision(null);
          }}
          hauteur={280}
          libelle="Carte : touchez pour placer votre commerce"
        />
        {position && (
          <p className="localisation-coordonnees">
            Code Plus : <strong className="mono">{codePlus(position.latitude, position.longitude)}</strong>
            {precision !== null && <span> · précision ±{precision} m</span>}
            {precision !== null && precision > 100 && (
              <span className="localisation-alerte"> — position peu précise : vérifiez le repère sur la carte.</span>
            )}
          </p>
        )}
      </fieldset>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-fuseau">
          Fuseau horaire de vos rendez-vous
        </label>
        <select
          id="loc-fuseau"
          className="form-input"
          value={fuseau}
          onChange={(e) => setFuseau(e.target.value as Fuseau)}
        >
          {FUSEAUX_RDC.map((f) => (
            <option key={f.valeur} value={f.valeur}>
              {f.libelle}
            </option>
          ))}
        </select>
        {suggestion && suggestion !== fuseau && (
          <p className="localisation-suggestion" role="status">
            D&apos;après la position de votre commerce, le bon fuseau est{" "}
            <strong>
              {suggestion === "Africa/Lubumbashi" ? "celui de Lubumbashi (UTC+2)" : "celui de Kinshasa (UTC+1)"}
            </strong>
            .{" "}
            <button type="button" className="dash-btn-text" onClick={() => setFuseau(suggestion)}>
              Appliquer
            </button>
          </p>
        )}
        <p className="image-upload-hint">
          Les créneaux proposés et les rappels WhatsApp suivent cette heure. Un mauvais fuseau décale tout d&apos;une
          heure.
        </p>
      </div>

      <PendingButton pending={pending} pendingLabel="Enregistrement…">
        Enregistrer la localisation
      </PendingButton>

      <div className="localisation-photo">
        <ImageUploadField
          businessId={businessId}
          kind="devanture"
          label="Photo de la devanture"
          hint="Une photo de l'entrée, prise depuis la rue : vos clients reconnaîtront votre commerce en arrivant."
          currentUrl={initial.photoDevanture}
          aspect="large"
          updateAction={mettreAJourImageBusiness}
        />
      </div>
    </form>
  );
}
