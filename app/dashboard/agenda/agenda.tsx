"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { arrondirQuartDHeure, placerBlocs } from "@/lib/agenda";
import { ajouterJours, formaterJour, minutesEnHeure } from "@/lib/fuseau";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import { RdvFormModal, type ServiceOption, type ValeursRdv } from "./rdv-form";
import { RdvDetailModal } from "./rdv-detail";
import { IndispoDetailModal, IndispoFormModal } from "./indispo-modals";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";

/** Hauteur d'une minute dans la grille (66 px par heure). */
const PX_PAR_MINUTE = 1.1;

export type RdvAgenda = {
  id: string;
  jour: string;
  debut: number;
  fin: number;
  clientId: string | null;
  clientNom: string;
  clientTelephone: string;
  serviceId: string | null;
  serviceNom: string | null;
  duree: number;
  statut: string;
  notes: string | null;
  enLigne: boolean;
  /** Lien privé du client (gestion du rendez-vous, avis). */
  token: string;
  collaborateurId: string | null;
};

export type IndispoAgenda = {
  id: string;
  jour: string;
  debut: number;
  fin: number;
  motif: string | null;
  debutIso: string;
  finIso: string;
  /** null = tout le commerce */
  collaborateurId: string | null;
};

export type MembreAgenda = { id: string; nom: string; couleur: string; actif: boolean };

type HoraireJour = { ferme: boolean; ouverture: string; fermeture: string } | null;

/**
 * Une colonne de la grille : un jour (vue semaine ou agenda unique) ou un employé (vue jour, équipe).
 * collaborateurId : "tous" = toute l'équipe, null = rendez-vous non attribués / agenda unique.
 */
export type ColonneAgenda = {
  cle: string;
  jour: string;
  collaborateurId: string | null | "tous";
  titre: string | null;
  couleur?: string;
  horaire: HoraireJour;
};

type Fenetre =
  | { type: "creer"; valeurs: Partial<ValeursRdv> }
  | { type: "modifier"; rdv: RdvAgenda }
  | { type: "detail"; rdv: RdvAgenda }
  | { type: "indispo-creer"; jour: string; collaborateurId: string | null }
  | { type: "indispo-detail"; indispo: IndispoAgenda }
  | null;

export function Agenda({
  vue,
  date,
  jours,
  aujourdhui,
  maintenantMinutes,
  plage,
  colonnes,
  equipe,
  filtre,
  rendezVous,
  indisponibilites,
  services,
  fuseau,
  pays,
  enAttente,
  clientInitial,
  ouvrirCreation,
}: {
  vue: "jour" | "semaine";
  date: string;
  jours: string[];
  aujourdhui: string;
  maintenantMinutes: number;
  plage: { debut: number; fin: number };
  colonnes: ColonneAgenda[];
  equipe: MembreAgenda[];
  /** "" = toute l'équipe, sinon id de l'employé affiché */
  filtre: string;
  rendezVous: RdvAgenda[];
  indisponibilites: IndispoAgenda[];
  services: ServiceOption[];
  fuseau: string;
  /** Code pays du commerce : indicatif ajouté aux numéros saisis sans « + ». */
  pays: string;
  /** Inscriptions en liste d'attente sur la période affichée. */
  enAttente: number;
  clientInitial: { id: string; nom: string; telephone: string } | null;
  ouvrirCreation: boolean;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const router = useRouter();
  const [fenetre, setFenetre] = useState<Fenetre>(null);
  const couleurs = useMemo(() => new Map(equipe.map((m) => [m.id, m.couleur])), [equipe]);
  const nomsEquipe = useMemo(() => new Map(equipe.map((m) => [m.id, m.nom])), [equipe]);
  const membresActifs = equipe.filter((m) => m.actif);
  const collaborateurParDefaut = filtre || membresActifs[0]?.id || null;

  // Arrivée depuis une fiche client (« Nouveau rendez-vous ») : formulaire pré-rempli.
  useEffect(() => {
    if (ouvrirCreation) {
      setFenetre({
        type: "creer",
        valeurs: { date, client: clientInitial ?? undefined, collaborateurId: collaborateurParDefaut },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirCreation, clientInitial, date]);

  const hauteur = (plage.fin - plage.debut) * PX_PAR_MINUTE;
  const defilementRef = useRef<HTMLDivElement>(null);

  // À l'ouverture : l'agenda se place sur l'heure actuelle (ou le premier rendez-vous)
  // et, en vue semaine sur mobile, sur la colonne d'aujourd'hui.
  useEffect(() => {
    const conteneur = defilementRef.current;
    if (!conteneur) return;
    const premierRdv = Math.min(...rendezVous.map((r) => r.debut), Number.POSITIVE_INFINITY);
    const cible = jours.includes(aujourdhui) ? maintenantMinutes - 60 : premierRdv - 30;
    if (Number.isFinite(cible)) {
      conteneur.scrollTop = Math.max(0, (cible - plage.debut) * PX_PAR_MINUTE);
    }
    const colonneAujourdhui = conteneur.querySelector<HTMLElement>(".agenda-colonne-aujourdhui");
    if (vue === "semaine" && colonneAujourdhui && conteneur.scrollWidth > conteneur.clientWidth) {
      conteneur.scrollLeft = Math.max(0, colonneAujourdhui.offsetLeft - 60);
    }
    // Uniquement au changement de période affichée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vue, date, filtre]);

  const heures = useMemo(() => {
    const liste: number[] = [];
    for (let m = plage.debut; m < plage.fin; m += 60) liste.push(m);
    return liste;
  }, [plage]);

  const pas = vue === "semaine" ? 7 : 1;
  const lien = (cible: { vue?: string; date?: string; collab?: string }) => {
    const p = new URLSearchParams({ vue: cible.vue ?? vue, date: cible.date ?? date });
    const c = cible.collab ?? filtre;
    if (c) p.set("collab", c);
    return `/dashboard/agenda?${p.toString()}`;
  };

  const titre =
    vue === "jour"
      ? formaterJour(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }, locale)
      : `${formaterJour(jours[0], { day: "numeric", month: "short" }, locale)} – ${formaterJour(
          jours[jours.length - 1],
          { day: "numeric", month: "short", year: "numeric" },
          locale,
        )}`;

  const rdvVisibles = filtre ? rendezVous.filter((r) => r.collaborateurId === filtre) : rendezVous;
  const nbRdv = rdvVisibles.filter((r) => r.statut === "confirme").length;
  const vueParEmploye = colonnes.some((c) => c.titre !== null);

  function apresSucces() {
    setFenetre(null);
    router.refresh();
  }

  function collaborateurDeColonne(c: ColonneAgenda): string | null {
    return c.collaborateurId === "tous" ? collaborateurParDefaut : c.collaborateurId;
  }

  function clicColonne(colonne: ColonneAgenda, e: React.MouseEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return; // clic sur un bloc : géré par le bloc
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    const minutes = arrondirQuartDHeure(plage.debut + y / PX_PAR_MINUTE);
    setFenetre({
      type: "creer",
      valeurs: { date: colonne.jour, heure: minutesEnHeure(minutes), collaborateurId: collaborateurDeColonne(colonne) },
    });
  }

  return (
    <div className="agenda">
      <div className="agenda-barre">
        <div className="agenda-titre">
          <h1>{t("agenda.titre")}</h1>
          <p className="agenda-periode">
            <span className="agenda-periode-date">{titre}</span>
            <span className="agenda-compteur">
              {pluriel(t, "agenda.nbRdv", nbRdv)}
              {vue === "semaine" ? t("agenda.cetteSemaine") : ""}
            </span>
          </p>
        </div>

        <div className="agenda-actions">
          <button
            type="button"
            className="dash-btn"
            onClick={() =>
              setFenetre({
                type: "creer",
                valeurs: { date: date < aujourdhui ? aujourdhui : date, collaborateurId: collaborateurParDefaut },
              })
            }
          >
            {t("agenda.plusRdv")}
          </button>
          <button
            type="button"
            className="dash-btn dash-btn-secondary"
            onClick={() => setFenetre({ type: "indispo-creer", jour: date, collaborateurId: filtre || null })}
          >
            {t("agenda.bloquer")}
          </button>
        </div>
      </div>

      <div className="agenda-navigation">
        <div className="agenda-nav-groupe" role="group" aria-label={t("agenda.changerPeriode")}>
          <Link
            href={lien({ date: ajouterJours(date, -pas) })}
            className="agenda-nav-btn"
            aria-label={vue === "jour" ? t("agenda.jourPrecedent") : t("agenda.semainePrecedente")}
          >
            <ArrowLeftIcon size={16} className="icone-sens" />
          </Link>
          <Link href={lien({ date: aujourdhui })} className="agenda-nav-btn agenda-nav-aujourdhui">
            {t("agenda.aujourdhui")}
          </Link>
          <Link
            href={lien({ date: ajouterJours(date, pas) })}
            className="agenda-nav-btn"
            aria-label={vue === "jour" ? t("agenda.jourSuivant") : t("agenda.semaineSuivante")}
          >
            <ArrowRightIcon size={16} className="icone-sens" />
          </Link>
          <label className="sr-only" htmlFor="agenda-aller-a">
            {t("agenda.allerDate")}
          </label>
          <input
            id="agenda-aller-a"
            type="date"
            className="agenda-date-input"
            value={date}
            onChange={(e) => e.target.value && router.push(lien({ date: e.target.value }))}
          />
        </div>

        <div className="agenda-vues" role="group" aria-label={t("agenda.affichage")}>
          <Link
            href={lien({ vue: "jour" })}
            className={`dash-chip ${vue === "jour" ? "dash-chip-active" : ""}`}
            aria-current={vue === "jour" ? "page" : undefined}
          >
            {t("agenda.jour")}
          </Link>
          <Link
            href={lien({ vue: "semaine" })}
            className={`dash-chip ${vue === "semaine" ? "dash-chip-active" : ""}`}
            aria-current={vue === "semaine" ? "page" : undefined}
          >
            {t("agenda.semaine")}
          </Link>
        </div>
      </div>

      {equipe.length > 0 && (
        <nav className="agenda-equipe" aria-label={t("agenda.filtrerEmploye")}>
          <Link
            href={lien({ collab: "" }).replace(/&collab=[^&]*/, "")}
            className={`dash-chip ${filtre === "" ? "dash-chip-active" : ""}`}
            aria-current={filtre === "" ? "page" : undefined}
          >
            {t("agenda.touteEquipe")}
          </Link>
          {equipe
            .filter((m) => m.actif || m.id === filtre)
            .map((m) => (
              <Link
                key={m.id}
                href={lien({ collab: m.id })}
                className={`dash-chip agenda-chip-membre ${filtre === m.id ? "dash-chip-active" : ""}`}
                aria-current={filtre === m.id ? "page" : undefined}
              >
                <span className="agenda-chip-pastille" style={{ background: m.couleur }} aria-hidden="true" />
                {m.nom}
              </Link>
            ))}
        </nav>
      )}

      <div
        ref={defilementRef}
        className={`agenda-grille-scroll ${vue === "semaine" || vueParEmploye ? "agenda-semaine" : "agenda-jour"}`}
      >
        <div className="agenda-grille" style={{ ["--nb-jours" as string]: colonnes.length }}>
          {/* En-têtes */}
          <div className="agenda-coin" aria-hidden="true" />
          {colonnes.map((c) => (
            <div
              key={c.cle}
              className={`agenda-entete ${!c.titre && c.jour === aujourdhui ? "agenda-entete-aujourdhui" : ""}`}
            >
              {c.titre ? (
                <span className="agenda-entete-lien agenda-entete-membre">
                  {c.couleur && (
                    <span className="agenda-chip-pastille" style={{ background: c.couleur }} aria-hidden="true" />
                  )}
                  <span className="agenda-entete-nom">{c.titre}</span>
                </span>
              ) : vue === "semaine" ? (
                <Link href={lien({ vue: "jour", date: c.jour })} className="agenda-entete-lien">
                  <span className="agenda-entete-jour">{formaterJour(c.jour, { weekday: "short" }, locale)}</span>
                  <span className="agenda-entete-num">{formaterJour(c.jour, { day: "numeric" }, locale)}</span>
                </Link>
              ) : (
                <span className="agenda-entete-lien">
                  <span className="agenda-entete-jour">{formaterJour(c.jour, { weekday: "long" }, locale)}</span>
                  <span className="agenda-entete-num">{formaterJour(c.jour, { day: "numeric" }, locale)}</span>
                </span>
              )}
            </div>
          ))}

          {/* Colonne des heures */}
          <div className="agenda-heures" style={{ height: hauteur }} aria-hidden="true">
            {heures.map((m) => (
              <span key={m} className="agenda-heure" style={{ top: (m - plage.debut) * PX_PAR_MINUTE }}>
                {minutesEnHeure(m)}
              </span>
            ))}
          </div>

          {/* Colonnes */}
          {colonnes.map((colonne) => {
            const { jour, horaire } = colonne;
            const pourColonne = (collabId: string | null) =>
              colonne.collaborateurId === "tous" || collabId === colonne.collaborateurId;
            const blocs = placerBlocs([
              ...indisponibilites
                .filter((i) => i.jour === jour && (i.collaborateurId === null || pourColonne(i.collaborateurId)))
                .map((i) => ({ ...i, id: `i-${i.id}-${colonne.cle}`, genre: "indispo" as const, source: i })),
              ...rendezVous
                .filter((r) => r.jour === jour && pourColonne(r.collaborateurId))
                .map((r) => ({ ...r, genre: "rdv" as const, source: r })),
            ]);
            const ouvert = horaire && !horaire.ferme;
            const debutOuvert = ouvert ? Math.max(plage.debut, heureMin(horaire.ouverture)) : plage.fin;
            const finOuvert = ouvert ? Math.min(plage.fin, heureMin(horaire.fermeture)) : plage.fin;

            return (
              <div
                key={colonne.cle}
                className={`agenda-colonne ${jour === aujourdhui ? "agenda-colonne-aujourdhui" : ""}`}
                style={{ height: hauteur, ["--px-heure" as string]: `${60 * PX_PAR_MINUTE}px` }}
                onClick={(e) => clicColonne(colonne, e)}
              >
                {/* Zones fermées (hors horaires) */}
                {debutOuvert > plage.debut && (
                  <div
                    className="agenda-ferme"
                    style={{ top: 0, height: (debutOuvert - plage.debut) * PX_PAR_MINUTE }}
                    aria-hidden="true"
                  />
                )}
                {finOuvert < plage.fin && (
                  <div
                    className="agenda-ferme"
                    style={{
                      top: (finOuvert - plage.debut) * PX_PAR_MINUTE,
                      height: (plage.fin - finOuvert) * PX_PAR_MINUTE,
                    }}
                    aria-hidden="true"
                  />
                )}

                {blocs.map((b) => {
                  const debut = Math.max(b.debut, plage.debut);
                  const fin = Math.min(b.fin, plage.fin);
                  const style: React.CSSProperties = {
                    top: (debut - plage.debut) * PX_PAR_MINUTE,
                    height: Math.max(22, (fin - debut) * PX_PAR_MINUTE - 2),
                    insetInlineStart: `calc(${(b.colonne / b.colonnes) * 100}% + 2px)`,
                    width: `calc(${100 / b.colonnes}% - 4px)`,
                  };
                  if (b.genre === "indispo") {
                    const indispo = b.source;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        className="agenda-bloc agenda-bloc-indispo"
                        style={style}
                        onClick={() => setFenetre({ type: "indispo-detail", indispo })}
                      >
                        <span className="agenda-bloc-titre">
                          {indispo.motif || t("agenda.indisponible")}
                          {indispo.collaborateurId && colonne.collaborateurId === "tous" && equipe.length > 0
                            ? ` · ${nomsEquipe.get(indispo.collaborateurId) ?? ""}`
                            : ""}
                        </span>
                      </button>
                    );
                  }
                  const rdv = b.source;
                  const court = fin - debut < 40;
                  const couleur = rdv.collaborateurId ? couleurs.get(rdv.collaborateurId) : undefined;
                  if (couleur && rdv.statut === "confirme") style.borderInlineStartColor = couleur;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`agenda-bloc agenda-bloc-${rdv.statut} ${court ? "agenda-bloc-court" : ""}`}
                      style={style}
                      onClick={() => setFenetre({ type: "detail", rdv })}
                      aria-label={`${minutesEnHeure(rdv.debut)}, ${rdv.clientNom}${rdv.serviceNom ? `, ${rdv.serviceNom}` : ""}${
                        rdv.collaborateurId
                          ? t("agenda.blocAvec", { nom: nomsEquipe.get(rdv.collaborateurId) ?? "" })
                          : ""
                      }`}
                    >
                      <span className="agenda-bloc-heure">
                        {minutesEnHeure(rdv.debut)}
                        {rdv.enLigne && (
                          <span className="agenda-bloc-enligne" title={t("agenda.reserveEnLigne")}>
                            {" "}
                            {t("agenda.enLigne")}
                          </span>
                        )}
                      </span>
                      <span className="agenda-bloc-titre">{rdv.clientNom}</span>
                      {!court && rdv.serviceNom && <span className="agenda-bloc-service">{rdv.serviceNom}</span>}
                    </button>
                  );
                })}

                {jour === aujourdhui && maintenantMinutes >= plage.debut && maintenantMinutes <= plage.fin && (
                  <div
                    className="agenda-maintenant"
                    style={{ top: (maintenantMinutes - plage.debut) * PX_PAR_MINUTE }}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {enAttente > 0 && (
        <a href="/dashboard/attente" className="agenda-attente">
          {pluriel(t, "attente.pro.agenda", enAttente)}
        </a>
      )}
      <p className="agenda-astuce">{t("agenda.astuce")}</p>

      {fenetre?.type === "creer" && (
        <RdvFormModal
          mode="creer"
          pays={pays}
          services={services}
          equipe={membresActifs}
          valeursInitiales={fenetre.valeurs}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "modifier" && (
        <RdvFormModal
          mode="modifier"
          pays={pays}
          rdvId={fenetre.rdv.id}
          services={services}
          equipe={equipe.filter((m) => m.actif || m.id === fenetre.rdv.collaborateurId)}
          valeursInitiales={{
            date: fenetre.rdv.jour,
            heure: minutesEnHeure(fenetre.rdv.debut),
            duree: fenetre.rdv.duree,
            serviceId: fenetre.rdv.serviceId,
            notes: fenetre.rdv.notes ?? "",
            client: fenetre.rdv.clientId
              ? { id: fenetre.rdv.clientId, nom: fenetre.rdv.clientNom, telephone: fenetre.rdv.clientTelephone }
              : undefined,
            clientNom: fenetre.rdv.clientNom,
            clientTelephone: fenetre.rdv.clientTelephone,
            collaborateurId: fenetre.rdv.collaborateurId,
          }}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "detail" && (
        <RdvDetailModal
          rdv={fenetre.rdv}
          collaborateurNom={fenetre.rdv.collaborateurId ? (nomsEquipe.get(fenetre.rdv.collaborateurId) ?? null) : null}
          estPasse={
            fenetre.rdv.jour < aujourdhui || (fenetre.rdv.jour === aujourdhui && fenetre.rdv.debut <= maintenantMinutes)
          }
          onFermer={() => setFenetre(null)}
          onModifier={() => setFenetre({ type: "modifier", rdv: fenetre.rdv })}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "indispo-creer" && (
        <IndispoFormModal
          jour={fenetre.jour}
          equipe={membresActifs}
          collaborateurInitial={fenetre.collaborateurId}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "indispo-detail" && (
        <IndispoDetailModal
          indispo={fenetre.indispo}
          collaborateurNom={
            fenetre.indispo.collaborateurId ? (nomsEquipe.get(fenetre.indispo.collaborateurId) ?? null) : null
          }
          fuseau={fuseau}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
    </div>
  );
}

function heureMin(heure: string): number {
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + m;
}
