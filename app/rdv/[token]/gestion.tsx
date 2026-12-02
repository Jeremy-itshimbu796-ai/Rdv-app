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
  const [vue, setVue] = useState<Vue>("accueil");
  const [nouveauQuand, setNouveauQuand] = useState<string | null>(null);

  const recap = (
    <SpotlightCard className="recap-rdv" spotlightColor="rgba(240, 169, 58, 0.2)">
      <div className="service-nom">{serviceNom ?? "Rendez-vous"}</div>
      <div className="datetime">{nouveauQuand ?? quand}</div>
    </SpotlightCard>
  );

  if (statut === "annule" || vue === "annule") {
    return (
      <>
        {recap}
        <p className="annulation-succes">
          {vue === "annule" ? "Votre rendez-vous est annulé. Le commerce a été prévenu." : "Ce rendez-vous est annulé."}
        </p>
        <a href={`/${slug}`} className="btn-confirmer gestion-lien-btn">
          Reprendre un rendez-vous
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
          <p>C&apos;est noté ! Votre rendez-vous a été déplacé. Vous recevrez un rappel avant votre passage.</p>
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
              `${formaterJour(jour, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} à ${heure}`,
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
        <p className="no-creneaux">Ce rendez-vous est passé.</p>
      ) : statut === "confirme" ? (
        <div className="gestion-actions">
          {modifiable ? (
            <button type="button" className="btn-confirmer" onClick={() => setVue("deplacer")}>
              Changer de date ou d&apos;heure
            </button>
          ) : (
            <p className="gestion-info">
              Ce rendez-vous ne peut plus être déplacé en ligne
              {delaiHeures > 0 ? ` (moins de ${delaiHeures} h avant)` : ""}. Contactez directement le commerce.
            </p>
          )}
          <button type="button" className="btn-retour gestion-annuler" onClick={() => setVue("annuler")}>
            Annuler le rendez-vous
          </button>
        </div>
      ) : (
        <p className="no-creneaux">Ce rendez-vous ne peut plus être modifié.</p>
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
      if (!r.success) setErreur("Les disponibilités sont temporairement indisponibles.");
    });
    return () => {
      annule = true;
    };
  }, [token, jour]);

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
        ← Retour
      </button>
      <h2>Choisissez un nouveau créneau</h2>

      <label htmlFor="gestion-date" className="sr-only">
        Nouvelle date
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
        <div className="creneaux-grid" role="status" aria-busy="true" aria-label="Chargement des créneaux">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="creneau-skeleton" />
          ))}
        </div>
      ) : creneaux.length === 0 ? (
        !erreur && <p className="no-creneaux">Aucun créneau disponible ce jour-là. Essayez une autre date.</p>
      ) : (
        <div className="creneaux-grid" role="group" aria-label="Créneaux disponibles">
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
          ? "Enregistrement…"
          : choisi
            ? `Confirmer le ${formaterJour(jour, { day: "numeric", month: "long" })} à ${choisi}`
            : "Choisissez un créneau"}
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
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  return (
    <div className="booking-step gestion-confirmation">
      <h2>Annuler ce rendez-vous ?</h2>
      <p className="gestion-info">Le créneau sera libéré pour un autre client. Vous pourrez reprendre rendez-vous.</p>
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
        {pending ? "Annulation…" : "Oui, annuler"}
      </button>
      <button type="button" className="btn-retour" onClick={onRetour} disabled={pending}>
        Non, garder mon rendez-vous
      </button>
    </div>
  );
}

const LIBELLES_NOTE = ["", "Décevant", "Moyen", "Bien", "Très bien", "Excellent"];

function FormulaireAvis({ token, noteInitiale }: { token: string; noteInitiale: number | null }) {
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
        <p>Merci pour votre avis ! Il aide le commerce à s&apos;améliorer.</p>
        {envoye.lienGoogle && (
          <a
            href={envoye.lienGoogle}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-confirmer gestion-lien-btn"
          >
            Le partager aussi sur Google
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
      <h2>{noteInitiale ? "Modifier votre avis" : "Comment s'est passé votre rendez-vous ?"}</h2>

      <fieldset className="avis-etoiles" onMouseLeave={() => setSurvol(0)}>
        <legend className="sr-only">Votre note sur 5</legend>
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
            <span className="sr-only">
              {n} sur 5 : {LIBELLES_NOTE[n]}
            </span>
          </label>
        ))}
      </fieldset>
      <p className="avis-libelle" aria-live="polite">
        {affichee ? LIBELLES_NOTE[affichee] : "Touchez une étoile"}
      </p>

      <div className="champ">
        <label htmlFor="avis-commentaire">Un mot pour le commerce (facultatif)</label>
        <textarea
          id="avis-commentaire"
          rows={3}
          maxLength={600}
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          placeholder="Ce que vous avez apprécié…"
        />
      </div>

      {erreur && (
        <p className="erreur-msg" role="alert">
          {erreur}
        </p>
      )}

      <button type="submit" className="btn-confirmer" disabled={note === 0 || pending}>
        {pending ? "Envoi…" : "Envoyer mon avis"}
      </button>
    </form>
  );
}
