"use client";

import { useState, useTransition } from "react";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { useT } from "@/components/i18n/LangueProvider";
import { DELAIS_RELANCE, SEUILS_FIDELITE } from "@/lib/fidelite";
import { enregistrerFidelite } from "../clients/fidelite-actions";

export function FideliteForm({
  active,
  seuil,
  recompense,
  relanceJours,
}: {
  active: boolean;
  seuil: number;
  recompense: string;
  relanceJours: number;
}) {
  const t = useT();
  const [actif, setActif] = useState(active);
  const [nbVisites, setNbVisites] = useState(seuil);
  const [cadeau, setCadeau] = useState(recompense);
  const [delai, setDelai] = useState(relanceJours);
  const [erreur, setErreur] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const showToast = useToast();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setErreur(null);
        startTransition(async () => {
          const r = await enregistrerFidelite({
            active: actif,
            seuil: nbVisites,
            recompense: cadeau,
            relanceJours: delai,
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

      <div className="alertes-ligne reglage-ligne">
        <div>
          <p className="alertes-titre">{t("fidelite.reglages.carte")}</p>
          <p className="dash-card-subtitle">{t("fidelite.reglages.carteAide")}</p>
        </div>
        <label className="interrupteur">
          <input
            type="checkbox"
            role="switch"
            checked={actif}
            onChange={(e) => setActif(e.target.checked)}
            aria-label={t("fidelite.reglages.activer")}
          />
          <span className="interrupteur-piste" aria-hidden="true" />
        </label>
      </div>

      {actif && (
        <>
          <div className="form-group">
            <label className="form-label" htmlFor="fidelite-seuil">
              {t("fidelite.reglages.seuil")}
            </label>
            <select
              id="fidelite-seuil"
              className="form-input"
              value={nbVisites}
              onChange={(e) => setNbVisites(Number(e.target.value))}
            >
              {SEUILS_FIDELITE.map((n) => (
                <option key={n} value={n}>
                  {t("fidelite.reglages.seuilOption", { n })}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="fidelite-recompense">
              {t("fidelite.reglages.recompense")}
            </label>
            <input
              id="fidelite-recompense"
              className="form-input"
              maxLength={120}
              placeholder={t("fidelite.reglages.recompenseExemple")}
              value={cadeau}
              onChange={(e) => setCadeau(e.target.value)}
            />
          </div>
        </>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="fidelite-relance">
          {t("fidelite.reglages.relance")}
        </label>
        <select
          id="fidelite-relance"
          className="form-input"
          value={delai}
          onChange={(e) => setDelai(Number(e.target.value))}
        >
          {DELAIS_RELANCE.map((n) => (
            <option key={n} value={n}>
              {t("fidelite.reglages.relanceOption", { n })}
            </option>
          ))}
        </select>
        <p className="image-upload-hint">{t("fidelite.reglages.relanceAide")}</p>
      </div>

      <PendingButton pending={pending} pendingLabel={t("parametres.enregistrement")}>
        {t("parametres.enregistrer")}
      </PendingButton>
    </form>
  );
}
