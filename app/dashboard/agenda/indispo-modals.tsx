"use client";

import { useId, useState, useTransition } from "react";
import { Modal } from "@/components/Modal";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { ajouterJours, formaterJour, heureLocale, jourLocal } from "@/lib/fuseau";
import { creerIndisponibilite, supprimerIndisponibilite } from "./actions";
import type { IndispoAgenda } from "./agenda";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { enListe } from "@/lib/i18n/traduire";

/** Index des motifs rapides (libellés traduits) qui bloquent des journées entières : congés, fermeture. */
const MOTIFS_JOURNEE = [1, 3];

export function IndispoFormModal({
  jour,
  equipe,
  collaborateurInitial,
  onFermer,
  onSucces,
}: {
  jour: string;
  equipe: { id: string; nom: string }[];
  collaborateurInitial: string | null;
  onFermer: () => void;
  onSucces: () => void;
}) {
  const t = useT();
  const id = useId();
  const [collaborateurId, setCollaborateurId] = useState<string | null>(collaborateurInitial);
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [journeeEntiere, setJourneeEntiere] = useState(false);
  const [dateDebut, setDateDebut] = useState(jour);
  const [heureDebut, setHeureDebut] = useState("12:00");
  const [dateFin, setDateFin] = useState(jour);
  const [heureFin, setHeureFin] = useState("13:00");
  const [motif, setMotif] = useState("");

  function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    startTransition(async () => {
      const resultat = await creerIndisponibilite({
        dateDebut,
        heureDebut: journeeEntiere ? "00:00" : heureDebut,
        dateFin: journeeEntiere ? ajouterJours(dateFin, 1) : dateFin,
        heureFin: journeeEntiere ? "00:00" : heureFin,
        motif,
        collaborateurId,
      });
      if (!resultat.success) {
        setErreur(resultat.error);
        return;
      }
      showToast("success", t("agenda.indispo.bloque"));
      onSucces();
    });
  }

  return (
    <Modal titre={t("agenda.indispo.titre")} onFermer={onFermer}>
      <form onSubmit={soumettre} className="rdv-form">
        <p className="dash-muted">{t("agenda.indispo.explication")}</p>
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}

        <div className="indispo-motifs" role="group" aria-label={t("agenda.indispo.motifsRapides")}>
          {enListe(t("agenda.indispo.motifs")).map((m, i) => (
            <button
              key={m}
              type="button"
              className={`dash-chip ${motif === m ? "dash-chip-active" : ""}`}
              onClick={() => {
                setMotif(m);
                if (MOTIFS_JOURNEE.includes(i)) setJourneeEntiere(true);
                if (i === 0) setJourneeEntiere(false);
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-motif`}>
            {t("agenda.indispo.motif")}
          </label>
          <input
            id={`${id}-motif`}
            className="form-input"
            maxLength={120}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
          />
        </div>

        {equipe.length > 0 && (
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-qui`}>
              {t("agenda.indispo.concerne")}
            </label>
            <select
              id={`${id}-qui`}
              className="form-input"
              value={collaborateurId ?? ""}
              onChange={(e) => setCollaborateurId(e.target.value || null)}
            >
              <option value="">{t("agenda.indispo.toutCommerce")}</option>
              {equipe.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nom} uniquement
                </option>
              ))}
            </select>
          </div>
        )}

        <label className="rdv-case">
          <input type="checkbox" checked={journeeEntiere} onChange={(e) => setJourneeEntiere(e.target.checked)} />
          {t("agenda.indispo.journeesEntieres")}
        </label>

        <div className="rdv-ligne">
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-dd`}>
              {t("agenda.indispo.du")}
            </label>
            <input
              id={`${id}-dd`}
              type="date"
              className="form-input"
              value={dateDebut}
              onChange={(e) => {
                setDateDebut(e.target.value);
                if (e.target.value > dateFin) setDateFin(e.target.value);
              }}
              required
            />
          </div>
          {!journeeEntiere && (
            <div className="form-group">
              <label className="form-label" htmlFor={`${id}-hd`}>
                {t("agenda.indispo.a")}
              </label>
              <input
                id={`${id}-hd`}
                type="time"
                step={300}
                className="form-input"
                value={heureDebut}
                onChange={(e) => setHeureDebut(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        <div className="rdv-ligne">
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-df`}>
              {t("agenda.indispo.jusquau")}
            </label>
            <input
              id={`${id}-df`}
              type="date"
              className="form-input"
              min={dateDebut}
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              required
            />
          </div>
          {!journeeEntiere && (
            <div className="form-group">
              <label className="form-label" htmlFor={`${id}-hf`}>
                {t("agenda.indispo.a")}
              </label>
              <input
                id={`${id}-hf`}
                type="time"
                step={300}
                className="form-input"
                value={heureFin}
                onChange={(e) => setHeureFin(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        <div className="rdv-form-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            {t("agenda.indispo.annuler")}
          </button>
          <PendingButton pending={pending} pendingLabel={t("agenda.indispo.enregistrement")}>
            {t("agenda.indispo.bloquer")}
          </PendingButton>
        </div>
      </form>
    </Modal>
  );
}

export function IndispoDetailModal({
  indispo,
  collaborateurNom,
  fuseau,
  onFermer,
  onSucces,
}: {
  indispo: IndispoAgenda;
  collaborateurNom: string | null;
  fuseau: string;
  onFermer: () => void;
  onSucces: () => void;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const debut = new Date(indispo.debutIso);
  const fin = new Date(indispo.finIso);
  const decrire = (d: Date) =>
    t("agenda.indispo.jourA", {
      jour: formaterJour(jourLocal(d, fuseau), { weekday: "short", day: "numeric", month: "short" }, locale),
      heure: heureLocale(d, fuseau),
    });

  function supprimer() {
    startTransition(async () => {
      const resultat = await supprimerIndisponibilite(indispo.id);
      if (!resultat.success) {
        showToast("error", resultat.error);
        return;
      }
      showToast("success", t("agenda.indispo.debloque"));
      onSucces();
    });
  }

  return (
    <Modal titre={indispo.motif || t("agenda.indispo.creneauBloque")} onFermer={onFermer}>
      <div className="rdv-detail">
        <p className="rdv-detail-quand">
          {t("agenda.indispo.periode", { debut: decrire(debut) })}
          <br />
          {t("agenda.indispo.periodeFin", { fin: decrire(fin) })}
        </p>
        {collaborateurNom && (
          <p className="dash-muted">{t("agenda.indispo.concerneUniquement", { nom: collaborateurNom })}</p>
        )}
        <p className="dash-muted">{t("agenda.indispo.aucuneReservation")}</p>
        <div className="rdv-form-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            {t("agenda.indispo.fermer")}
          </button>
          <button type="button" className="dash-btn dash-btn-danger" onClick={supprimer} disabled={pending}>
            {pending ? t("agenda.indispo.suppression") : t("agenda.indispo.debloquer")}
          </button>
        </div>
      </div>
    </Modal>
  );
}
