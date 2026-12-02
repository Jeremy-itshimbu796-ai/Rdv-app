"use client";

import { useState, useTransition } from "react";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { enregistrerReglagesReservation } from "../avis/actions";

const DELAIS = [0, 1, 2, 4, 12, 24, 48];

export function ReglagesReservationForm({
  avisActifs,
  lienAvisGoogle,
  delaiModificationHeures,
}: {
  avisActifs: boolean;
  lienAvisGoogle: string;
  delaiModificationHeures: number;
}) {
  const [avis, setAvis] = useState(avisActifs);
  const [lien, setLien] = useState(lienAvisGoogle);
  const [delai, setDelai] = useState(delaiModificationHeures);
  const [erreur, setErreur] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const showToast = useToast();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setErreur(null);
        startTransition(async () => {
          const r = await enregistrerReglagesReservation({
            avisActifs: avis,
            lienAvisGoogle: lien,
            delaiModificationHeures: delai,
          });
          if (!r.success) {
            setErreur(r.error);
            return;
          }
          showToast("success", "Réglages enregistrés.");
        });
      }}
    >
      {erreur && (
        <p className="form-error" role="alert">
          {erreur}
        </p>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="reglage-delai">
          Jusqu&apos;à quand un client peut-il déplacer ou annuler en ligne ?
        </label>
        <select
          id="reglage-delai"
          className="form-input"
          value={delai}
          onChange={(e) => setDelai(Number(e.target.value))}
        >
          {DELAIS.map((h) => (
            <option key={h} value={h}>
              {h === 0 ? "Jusqu'à l'heure du rendez-vous" : `Jusqu'à ${h} h avant`}
            </option>
          ))}
        </select>
        <p className="image-upload-hint">Passé ce délai, le client doit vous contacter directement.</p>
      </div>

      <div className="alertes-ligne reglage-ligne">
        <div>
          <p className="alertes-titre">Avis clients</p>
          <p className="dash-card-subtitle">
            Après une visite, le client peut vous noter. Les avis s&apos;affichent sur votre page de réservation.
          </p>
        </div>
        <label className="interrupteur">
          <input
            type="checkbox"
            role="switch"
            checked={avis}
            onChange={(e) => setAvis(e.target.checked)}
            aria-label="Activer les avis clients"
          />
          <span className="interrupteur-piste" aria-hidden="true" />
        </label>
      </div>

      {avis && (
        <div className="form-group">
          <label className="form-label" htmlFor="reglage-google">
            Lien de votre fiche Google (facultatif)
          </label>
          <input
            id="reglage-google"
            className="form-input"
            type="url"
            inputMode="url"
            placeholder="https://g.page/r/…/review"
            value={lien}
            onChange={(e) => setLien(e.target.value)}
          />
          <p className="image-upload-hint">
            Les clients qui vous donnent 4 ou 5 étoiles seront invités à publier aussi leur avis sur Google.
          </p>
        </div>
      )}

      <PendingButton pending={pending} pendingLabel="Enregistrement…">
        Enregistrer
      </PendingButton>
    </form>
  );
}
