"use client";

import { useId, useState, useTransition } from "react";
import { Modal } from "@/components/Modal";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { ajouterJours, formaterJour, heureLocale, jourLocal } from "@/lib/fuseau";
import { creerIndisponibilite, supprimerIndisponibilite } from "./actions";
import type { IndispoAgenda } from "./agenda";

const MOTIFS_RAPIDES = ["Pause déjeuner", "Congés", "Formation", "Fermeture exceptionnelle"];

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
      showToast("success", "Créneau bloqué : il n'est plus proposé à la réservation.");
      onSucces();
    });
  }

  return (
    <Modal titre="Bloquer un créneau" onFermer={onFermer}>
      <form onSubmit={soumettre} className="rdv-form">
        <p className="dash-muted">
          Pause, congés ou fermeture exceptionnelle : vos clients ne pourront pas réserver pendant cette période.
        </p>
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}

        <div className="indispo-motifs" role="group" aria-label="Motifs rapides">
          {MOTIFS_RAPIDES.map((m) => (
            <button
              key={m}
              type="button"
              className={`dash-chip ${motif === m ? "dash-chip-active" : ""}`}
              onClick={() => {
                setMotif(m);
                if (m === "Congés" || m === "Fermeture exceptionnelle") setJourneeEntiere(true);
                if (m === "Pause déjeuner") setJourneeEntiere(false);
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-motif`}>
            Motif (facultatif)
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
              Concerne
            </label>
            <select
              id={`${id}-qui`}
              className="form-input"
              value={collaborateurId ?? ""}
              onChange={(e) => setCollaborateurId(e.target.value || null)}
            >
              <option value="">Tout le commerce</option>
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
          Journée(s) entière(s)
        </label>

        <div className="rdv-ligne">
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-dd`}>
              Du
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
                À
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
              Jusqu&apos;au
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
                À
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
            Annuler
          </button>
          <PendingButton pending={pending} pendingLabel="Enregistrement…">
            Bloquer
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
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const debut = new Date(indispo.debutIso);
  const fin = new Date(indispo.finIso);
  const decrire = (d: Date) =>
    `${formaterJour(jourLocal(d, fuseau), { weekday: "short", day: "numeric", month: "short" })} à ${heureLocale(d, fuseau)}`;

  function supprimer() {
    startTransition(async () => {
      const resultat = await supprimerIndisponibilite(indispo.id);
      if (!resultat.success) {
        showToast("error", resultat.error);
        return;
      }
      showToast("success", "Créneau débloqué.");
      onSucces();
    });
  }

  return (
    <Modal titre={indispo.motif || "Créneau bloqué"} onFermer={onFermer}>
      <div className="rdv-detail">
        <p className="rdv-detail-quand">
          Du {decrire(debut)}
          <br />
          au {decrire(fin)}
        </p>
        {collaborateurNom && <p className="dash-muted">Concerne uniquement {collaborateurNom}.</p>}
        <p className="dash-muted">Aucune réservation en ligne n&apos;est possible pendant cette période.</p>
        <div className="rdv-form-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            Fermer
          </button>
          <button type="button" className="dash-btn dash-btn-danger" onClick={supprimer} disabled={pending}>
            {pending ? "Suppression…" : "Débloquer ce créneau"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
