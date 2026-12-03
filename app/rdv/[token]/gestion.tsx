"use client";

import { useEffect, useState, useTransition } from "react";
import SpotlightCard from "@/components/SpotlightCard";
import { CheckIcon } from "@/components/Icons";
import { formaterJour } from "@/lib/fuseau";
import {
  annulerReservation,
  chargerCreneauxDeplacement,
  deplacerReservation,
  envoyerAvis,
  type CreneauDeplacement,
} from "./actions";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { enListe } from "@/lib/i18n/traduire";

type Vue = "accueil" | "deplacer" | "annuler" | "deplace" | "annule";

export function GestionRendezVous({
  token,
  slug,
  serviceNom,
  quand,
  jourActuel,
  aujourdhui,
  statut,
  estPasse,
  modifiable,
  delaiHeures,
  avisPossible,
  avisNote,
}: {
  token: string;
  slug: string;
  serviceNom: string | null;
  quand: string;
  jourActuel: string;
  aujourdhui: string;
  statut: string;
  estPasse: boolean;
  modifiable: boolean;
  delaiHeures: number;
  avisPossible: boolean;
  avisNote: number | null;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const [vue, setVue] = useState<Vue>("accueil");
  const [nouveauQuand, setNouveauQuand] = useState<string | null>(null);

  const recap = (
    <SpotlightCard className="recap-rdv" spotlightColor="rgba(240, 169, 58, 0.2)">
      <div className="service-nom">{serviceNom ?? t("rendezVousClient.rendezVous")}</div>
      <div className="datetime">{nouveauQuand ?? quand}</div>
    </SpotlightCard>
  );

  if (statut === "annule" || vue === "annule") {
    return (
      <>
        {recap}
        <p className="annulation-succes">
          {vue === "annule" ? t("rendezVousClient.annuleParVous") : t("rendezVousClient.annule")}
        </p>
        <a href={`/${slug}`} className="btn-confirmer gestion-lien-btn">
          {t("rendezVousClient.reprendre")}
        </a>
      </>
    );
  }

  if (vue === "deplace") {
    return (
      <>
        <div className="gestion-succes">
          <span className="confirmation-check" aria-hidden="true">
            <CheckIcon size={28} />
          </span>
          <p>{t("rendezVousClient.deplace")}</p>
        </div>
        {recap}
      </>
    );
  }

  if (vue === "deplacer") {
    return (
      <>
        {recap}
        <ChoixNouveauCreneau
          token={token}
          jourInitial={jourActuel < aujourdhui ? aujourdhui : jourActuel}
          aujourdhui={aujourdhui}
          onRetour={() => setVue("accueil")}
          onDeplace={(jour, heure) => {
            setNouveauQuand(
              t("rendezVousClient.jourA", {
                jour: formaterJour(jour, { weekday: "long", day: "numeric", month: "long", year: "numeric" }, locale),
                heure,
              }),
            );
            setVue("deplace");
          }}
        />
      </>
    );
  }

  if (vue === "annuler") {
    return (
      <>
        {recap}
        <ConfirmationAnnulation token={token} onRetour={() => setVue("accueil")} onAnnule={() => setVue("annule")} />
      </>
    );
  }

  return (
    <>
      {recap}

      {avisPossible ? (
        <FormulaireAvis token={token} noteInitiale={avisNote} />
      ) : estPasse ? (
        <p className="no-creneaux">{t("rendezVousClient.passe")}</p>
      ) : statut === "confirme" ? (
        <div className="gestion-actions">
          {modifiable ? (
            <button type="button" className="btn-confirmer" onClick={() => setVue("deplacer")}>
              {t("rendezVousClient.changer")}
            </button>
          ) : (
            <p className="gestion-info">
              {delaiHeures > 0
                ? t("rendezVousClient.nonDeplacableDelai", { heures: delaiHeures })
                : t("rendezVousClient.nonDeplacable")}
            </p>
          )}
          <button type="button" className="btn-retour gestion-annuler" onClick={() => setVue("annuler")}>
            {t("rendezVousClient.annuler")}
          </button>
        </div>
      ) : (
        <p className="no-creneaux">{t("rendezVousClient.nonModifiable")}</p>
      )}
    </>
  );
}

function ChoixNouveauCreneau({
  token,
  jourInitial,
  aujourdhui,
  onRetour,
  onDeplace,
}: {
  token: string;
  jourInitial: string;
  aujourdhui: string;
  onRetour: () => void;
  onDeplace: (jour: string, heure: string) => void;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const [jour, setJour] = useState(jourInitial);
  const [creneaux, setCreneaux] = useState<CreneauDeplacement[] | null>(null);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let annule = false;
    setCreneaux(null);
    setChoisi(null);
    setErreur(null);
    chargerCreneauxDeplacement(token, jour).then((r) => {
      if (annule) return;
      setCreneaux(r.success ? r.creneaux.filter((c) => c.disponible) : []);
      if (!r.success) setErreur(t("reservation.erreurs.disponibilites"));
    });
    return () => {
      annule = true;
    };
  }, [token, jour, t]);

  function confirmer() {
    if (!choisi) return;
    setErreur(null);
    startTransition(async () => {
      const r = await deplacerReservation(token, jour, choisi);
      if (!r.success) {
        setErreur(r.error);
        return;
      }
      onDeplace(jour, choisi);
    });
  }

  return (
    <div className="booking-step">
      <button type="button" className="btn-retour" onClick={onRetour}>
        {t("rendezVousClient.retour")}
      </button>
      <h2>{t("rendezVousClient.nouveauCreneau")}</h2>

      <label htmlFor="gestion-date" className="sr-only">
        {t("rendezVousClient.nouvelleDate")}
      </label>
      <input
        id="gestion-date"
        type="date"
        className="date-picker"
        min={aujourdhui}
        value={jour}
        onChange={(e) => e.target.value && setJour(e.target.value)}
      />

      {creneaux === null ? (
        <div className="creneaux-grid" role="status" aria-busy="true" aria-label={t("reservation.chargementCreneaux")}>
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="creneau-skeleton" />
          ))}
        </div>
      ) : creneaux.length === 0 ? (
        !erreur && <p className="no-creneaux">{t("rendezVousClient.aucunCreneau")}</p>
      ) : (
        <div className="creneaux-grid" role="group" aria-label={t("reservation.creneauxDisponibles")}>
          {creneaux.map((c) => (
            <button
              key={c.heure}
              type="button"
              aria-pressed={choisi === c.heure}
              className={`creneau-btn ${choisi === c.heure ? "creneau-btn-choisi" : ""}`}
              onClick={() => setChoisi(c.heure)}
            >
              {c.heure}
            </button>
          ))}
        </div>
      )}

      {erreur && (
        <p className="erreur-msg" role="alert">
          {erreur}
        </p>
      )}

      <button type="button" className="btn-confirmer" disabled={!choisi || pending} onClick={confirmer}>
        {pending
          ? t("rendezVousClient.enregistrement")
          : choisi
            ? t("rendezVousClient.confirmerLe", {
                jour: formaterJour(jour, { day: "numeric", month: "long" }, locale),
                heure: choisi,
              })
            : t("rendezVousClient.choisissezCreneau")}
      </button>
    </div>
  );
}

function ConfirmationAnnulation({
  token,
  onRetour,
  onAnnule,
}: {
  token: string;
  onRetour: () => void;
  onAnnule: () => void;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  return (
    <div className="booking-step gestion-confirmation">
      <h2>{t("rendezVousClient.annulerQuestion")}</h2>
      <p className="gestion-info">{t("rendezVousClient.annulerInfo")}</p>
      {erreur && (
        <p className="erreur-msg" role="alert">
          {erreur}
        </p>
      )}
      <button
        type="button"
        className="btn-confirmer annulation-btn"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setErreur(null);
            const r = await annulerReservation(token);
            if (!r.success) {
              setErreur(r.error);
              return;
            }
            onAnnule();
          })
        }
      >
        {pending ? t("rendezVousClient.annulation") : t("rendezVousClient.ouiAnnuler")}
      </button>
      <button type="button" className="btn-retour" onClick={onRetour} disabled={pending}>
        {t("rendezVousClient.garder")}
      </button>
    </div>
  );
}

function FormulaireAvis({ token, noteInitiale }: { token: string; noteInitiale: number | null }) {
  const t = useT();
  /** Libellé de la note n (1 à 5). */
  const libelleNote = (n: number) => enListe(t("rendezVousClient.notes"))[n - 1] ?? "";
  const [note, setNote] = useState(noteInitiale ?? 0);
  const [survol, setSurvol] = useState(0);
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState<{ lienGoogle: string | null } | null>(null);
  const [pending, startTransition] = useTransition();

  if (envoye) {
    return (
      <div className="gestion-succes">
        <span className="confirmation-check" aria-hidden="true">
          <CheckIcon size={28} />
        </span>
        <p>{t("rendezVousClient.merciAvis")}</p>
        {envoye.lienGoogle && (
          <a
            href={envoye.lienGoogle}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-confirmer gestion-lien-btn"
          >
            {t("rendezVousClient.partagerGoogle")}
          </a>
        )}
      </div>
    );
  }

  const affichee = survol || note;

  return (
    <form
      className="booking-step avis-form"
      onSubmit={(e) => {
        e.preventDefault();
        setErreur(null);
        startTransition(async () => {
          const r = await envoyerAvis(token, note, commentaire);
          if (!r.success) {
            setErreur(r.error);
            return;
          }
          setEnvoye({ lienGoogle: r.lienGoogle });
        });
      }}
    >
      <h2>{noteInitiale ? t("rendezVousClient.modifierAvis") : t("rendezVousClient.commentSestPasse")}</h2>

      <fieldset className="avis-etoiles" onMouseLeave={() => setSurvol(0)}>
        <legend className="sr-only">{t("rendezVousClient.noteSurCinq")}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className={`avis-etoile ${n <= affichee ? "avis-etoile-active" : ""}`}
            onMouseEnter={() => setSurvol(n)}
          >
            <input
              type="radio"
              name="note"
              value={n}
              checked={note === n}
              onChange={() => setNote(n)}
              className="sr-only"
            />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{t("rendezVousClient.noteDetail", { n, libelle: libelleNote(n) })}</span>
          </label>
        ))}
      </fieldset>
      <p className="avis-libelle" aria-live="polite">
        {affichee ? libelleNote(affichee) : t("rendezVousClient.toucherEtoile")}
      </p>

      <div className="champ">
        <label htmlFor="avis-commentaire">{t("rendezVousClient.motCommerce")}</label>
        <textarea
          id="avis-commentaire"
          rows={3}
          maxLength={600}
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          placeholder={t("rendezVousClient.placeholderAvis")}
        />
      </div>

      {erreur && (
        <p className="erreur-msg" role="alert">
          {erreur}
        </p>
      )}

      <button type="submit" className="btn-confirmer" disabled={note === 0 || pending}>
        {pending ? t("rendezVousClient.envoi") : t("rendezVousClient.envoyerAvis")}
      </button>
    </form>
  );
}
