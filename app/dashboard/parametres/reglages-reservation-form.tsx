"use client";

import { useState, useTransition } from "react";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { enregistrerReglagesReservation } from "../avis/actions";
import { useT } from "@/components/i18n/LangueProvider";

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
  const t = useT();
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
          showToast("success", t("parametres.reglages.enregistres"));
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
          {t("parametres.reglages.delai")}
        </label>
        <select
          id="reglage-delai"
          className="form-input"
          value={delai}
          onChange={(e) => setDelai(Number(e.target.value))}
        >
          {DELAIS.map((h) => (
            <option key={h} value={h}>
              {h === 0 ? t("parametres.reglages.jusquaRdv") : t("parametres.reglages.jusquaAvant", { h })}
            </option>
          ))}
        </select>
        <p className="image-upload-hint">{t("parametres.reglages.delaiAide")}</p>
      </div>

      <div className="alertes-ligne reglage-ligne">
        <div>
          <p className="alertes-titre">{t("parametres.reglages.avis")}</p>
          <p className="dash-card-subtitle">{t("parametres.reglages.avisAide")}</p>
        </div>
        <label className="interrupteur">
          <input
            type="checkbox"
            role="switch"
            checked={avis}
            onChange={(e) => setAvis(e.target.checked)}
            aria-label={t("parametres.reglages.activerAvis")}
          />
          <span className="interrupteur-piste" aria-hidden="true" />
        </label>
      </div>

      {avis && (
        <div className="form-group">
          <label className="form-label" htmlFor="reglage-google">
            {t("parametres.reglages.lienGoogle")}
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
          <p className="image-upload-hint">{t("parametres.reglages.lienGoogleAide")}</p>
        </div>
      )}

      <PendingButton pending={pending} pendingLabel={t("parametres.enregistrement")}>
        {t("parametres.enregistrer")}
      </PendingButton>
    </form>
  );
}
