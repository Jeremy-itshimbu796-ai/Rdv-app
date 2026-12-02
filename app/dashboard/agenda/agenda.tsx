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
};

export type IndispoAgenda = {
  id: string;
  jour: string;
  debut: number;
  fin: number;
  motif: string | null;
  debutIso: string;
  finIso: string;
};

type HoraireJour = { ferme: boolean; ouverture: string; fermeture: string } | null;

type Fenetre =
  | { type: "creer"; valeurs: Partial<ValeursRdv> }
  | { type: "modifier"; rdv: RdvAgenda }
  | { type: "detail"; rdv: RdvAgenda }
  | { type: "indispo-creer"; jour: string; heure?: string }
  | { type: "indispo-detail"; indispo: IndispoAgenda }
  | null;

export function Agenda({
  vue,
  date,
  jours,
  aujourdhui,
  maintenantMinutes,
  plage,
  horairesParJour,
  rendezVous,
  indisponibilites,
  services,
  fuseau,
  clientInitial,
  ouvrirCreation,
}: {
  vue: "jour" | "semaine";
  date: string;
  jours: string[];
  aujourdhui: string;
  maintenantMinutes: number;
  plage: { debut: number; fin: number };
  horairesParJour: Record<string, HoraireJour>;
  rendezVous: RdvAgenda[];
  indisponibilites: IndispoAgenda[];
  services: ServiceOption[];
  fuseau: string;
  clientInitial: { id: string; nom: string; telephone: string } | null;
  ouvrirCreation: boolean;
}) {
  const router = useRouter();
  const [fenetre, setFenetre] = useState<Fenetre>(null);

  // Arrivée depuis une fiche client (« Nouveau rendez-vous ») : formulaire pré-rempli.
  useEffect(() => {
    if (ouvrirCreation) {
      setFenetre({
        type: "creer",
        valeurs: { date, client: clientInitial ?? undefined },
      });
    }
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
    if (colonneAujourdhui && conteneur.scrollWidth > conteneur.clientWidth) {
      conteneur.scrollLeft = Math.max(0, colonneAujourdhui.offsetLeft - 60);
    }
    // Uniquement au changement de période affichée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vue, date]);
  const heures = useMemo(() => {
    const liste: number[] = [];
    for (let m = plage.debut; m < plage.fin; m += 60) liste.push(m);
    return liste;
  }, [plage]);

  const pas = vue === "semaine" ? 7 : 1;
  const lien = (cible: { vue?: string; date?: string }) =>
    `/dashboard/agenda?vue=${cible.vue ?? vue}&date=${cible.date ?? date}`;

  const titre =
    vue === "jour"
      ? formaterJour(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : `${formaterJour(jours[0], { day: "numeric", month: "short" })} – ${formaterJour(jours[jours.length - 1], {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}`;

  const nbRdv = rendezVous.filter((r) => r.statut === "confirme").length;

  function apresSucces() {
    setFenetre(null);
    router.refresh();
  }

  function clicColonne(jour: string, e: React.MouseEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return; // clic sur un bloc : géré par le bloc
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    const minutes = arrondirQuartDHeure(plage.debut + y / PX_PAR_MINUTE);
    setFenetre({ type: "creer", valeurs: { date: jour, heure: minutesEnHeure(minutes) } });
  }

  return (
    <div className="agenda">
      <div className="agenda-barre">
        <div className="agenda-titre">
          <h1>Agenda</h1>
          <p className="agenda-periode">
            <span className="agenda-periode-date">{titre}</span>
            <span className="agenda-compteur">
              {nbRdv} rendez-vous{vue === "semaine" ? " cette semaine" : ""}
            </span>
          </p>
        </div>

        <div className="agenda-actions">
          <button
            type="button"
            className="dash-btn"
            onClick={() => setFenetre({ type: "creer", valeurs: { date: date < aujourdhui ? aujourdhui : date } })}
          >
            + Rendez-vous
          </button>
          <button
            type="button"
            className="dash-btn dash-btn-secondary"
            onClick={() => setFenetre({ type: "indispo-creer", jour: date })}
          >
            Bloquer un créneau
          </button>
        </div>
      </div>

      <div className="agenda-navigation">
        <div className="agenda-nav-groupe" role="group" aria-label="Changer de période">
          <Link
            href={lien({ date: ajouterJours(date, -pas) })}
            className="agenda-nav-btn"
            aria-label={vue === "jour" ? "Jour précédent" : "Semaine précédente"}
          >
            <ArrowLeftIcon size={16} />
          </Link>
          <Link href={lien({ date: aujourdhui })} className="agenda-nav-btn agenda-nav-aujourdhui">
            Aujourd&apos;hui
          </Link>
          <Link
            href={lien({ date: ajouterJours(date, pas) })}
            className="agenda-nav-btn"
            aria-label={vue === "jour" ? "Jour suivant" : "Semaine suivante"}
          >
            <ArrowRightIcon size={16} />
          </Link>
          <label className="sr-only" htmlFor="agenda-aller-a">
            Aller à une date
          </label>
          <input
            id="agenda-aller-a"
            type="date"
            className="agenda-date-input"
            value={date}
            onChange={(e) => e.target.value && router.push(lien({ date: e.target.value }))}
          />
        </div>

        <div className="agenda-vues" role="group" aria-label="Affichage">
          <Link
            href={lien({ vue: "jour" })}
            className={`dash-chip ${vue === "jour" ? "dash-chip-active" : ""}`}
            aria-current={vue === "jour" ? "page" : undefined}
          >
            Jour
          </Link>
          <Link
            href={lien({ vue: "semaine" })}
            className={`dash-chip ${vue === "semaine" ? "dash-chip-active" : ""}`}
            aria-current={vue === "semaine" ? "page" : undefined}
          >
            Semaine
          </Link>
        </div>
      </div>

      <div
        ref={defilementRef}
        className={`agenda-grille-scroll ${vue === "semaine" ? "agenda-semaine" : "agenda-jour"}`}
      >
        <div className="agenda-grille" style={{ ["--nb-jours" as string]: jours.length }}>
          {/* En-têtes des jours */}
          <div className="agenda-coin" aria-hidden="true" />
          {jours.map((jour) => (
            <div key={jour} className={`agenda-entete ${jour === aujourdhui ? "agenda-entete-aujourdhui" : ""}`}>
              {vue === "semaine" ? (
                <Link href={lien({ vue: "jour", date: jour })} className="agenda-entete-lien">
                  <span className="agenda-entete-jour">{formaterJour(jour, { weekday: "short" })}</span>
                  <span className="agenda-entete-num">{formaterJour(jour, { day: "numeric" })}</span>
                </Link>
              ) : (
                <span className="agenda-entete-lien">
                  <span className="agenda-entete-jour">{formaterJour(jour, { weekday: "long" })}</span>
                  <span className="agenda-entete-num">{formaterJour(jour, { day: "numeric" })}</span>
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

          {/* Colonnes des jours */}
          {jours.map((jour) => {
            const horaire = horairesParJour[jour];
            const blocsJour = placerBlocs([
              ...indisponibilites
                .filter((i) => i.jour === jour)
                .map((i) => ({ ...i, id: `i-${i.id}-${jour}`, genre: "indispo" as const, source: i })),
              ...rendezVous.filter((r) => r.jour === jour).map((r) => ({ ...r, genre: "rdv" as const, source: r })),
            ]);
            const ouvert = horaire && !horaire.ferme;
            const debutOuvert = ouvert ? Math.max(plage.debut, heureMin(horaire.ouverture)) : plage.fin;
            const finOuvert = ouvert ? Math.min(plage.fin, heureMin(horaire.fermeture)) : plage.fin;

            return (
              <div
                key={jour}
                className={`agenda-colonne ${jour === aujourdhui ? "agenda-colonne-aujourdhui" : ""}`}
                style={{ height: hauteur, ["--px-heure" as string]: `${60 * PX_PAR_MINUTE}px` }}
                onClick={(e) => clicColonne(jour, e)}
                aria-label={`${formaterJour(jour, { weekday: "long", day: "numeric", month: "long" })} : cliquez sur un créneau libre pour ajouter un rendez-vous`}
              >
                {/* Zones fermées (hors horaires d'ouverture) */}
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

                {blocsJour.map((b) => {
                  const debut = Math.max(b.debut, plage.debut);
                  const fin = Math.min(b.fin, plage.fin);
                  const style = {
                    top: (debut - plage.debut) * PX_PAR_MINUTE,
                    height: Math.max(22, (fin - debut) * PX_PAR_MINUTE - 2),
                    left: `calc(${(b.colonne / b.colonnes) * 100}% + 2px)`,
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
                        <span className="agenda-bloc-titre">{indispo.motif || "Indisponible"}</span>
                      </button>
                    );
                  }
                  const rdv = b.source;
                  const court = fin - debut < 40;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`agenda-bloc agenda-bloc-${rdv.statut} ${court ? "agenda-bloc-court" : ""}`}
                      style={style}
                      onClick={() => setFenetre({ type: "detail", rdv })}
                      aria-label={`${minutesEnHeure(rdv.debut)}, ${rdv.clientNom}${rdv.serviceNom ? `, ${rdv.serviceNom}` : ""}`}
                    >
                      <span className="agenda-bloc-heure">
                        {minutesEnHeure(rdv.debut)}
                        {rdv.enLigne && (
                          <span className="agenda-bloc-enligne" title="Réservé en ligne">
                            {" "}
                            · en ligne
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

      <p className="agenda-astuce">Astuce : touchez un créneau libre pour y ajouter un rendez-vous.</p>

      {fenetre?.type === "creer" && (
        <RdvFormModal
          mode="creer"
          services={services}
          valeursInitiales={fenetre.valeurs}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "modifier" && (
        <RdvFormModal
          mode="modifier"
          rdvId={fenetre.rdv.id}
          services={services}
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
          }}
          onFermer={() => setFenetre(null)}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "detail" && (
        <RdvDetailModal
          rdv={fenetre.rdv}
          estPasse={
            fenetre.rdv.jour < aujourdhui || (fenetre.rdv.jour === aujourdhui && fenetre.rdv.debut <= maintenantMinutes)
          }
          onFermer={() => setFenetre(null)}
          onModifier={() => setFenetre({ type: "modifier", rdv: fenetre.rdv })}
          onSucces={apresSucces}
        />
      )}
      {fenetre?.type === "indispo-creer" && (
        <IndispoFormModal jour={fenetre.jour} onFermer={() => setFenetre(null)} onSucces={apresSucces} />
      )}
      {fenetre?.type === "indispo-detail" && (
        <IndispoDetailModal
          indispo={fenetre.indispo}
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
