"use client";

import { useState, useEffect, useRef } from "react";
import { reservationSchema } from "@/lib/validation";
import {
  chargerCollaborateursPublics,
  chargerCreneauxPublics,
  creerReservation,
  type CollaborateurPublic,
  type CreneauPublic,
} from "./actions";
import type { Service } from "@/lib/types";
import { CheckIcon, ArrowLeftIcon } from "@/components/Icons";
import { ApercuWhatsApp, Pill, Telephone } from "@/components/ui";
import "./booking.css";
import { exempleNumero, numeroInternational, trouverPays } from "@/lib/pays";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { ListeAttente } from "./liste-attente";

type Etape = "service" | "praticien" | "creneau" | "coordonnees" | "confirme";

export default function FormulaireReservation({
  slug,
  commerce,
  pays,
  services,
}: {
  slug: string;
  commerce: string;
  /** Code pays du commerce : son indicatif complète le numéro tapé sans « + ». */
  pays: string;
  services: Service[];
}) {
  const infosPays = trouverPays(pays);
  const t = useT();
  const locale = localeIntl(useLangue());
  const [etape, setEtape] = useState<Etape>("service");
  const [serviceChoisi, setServiceChoisi] = useState<Service | null>(null);
  const [equipe, setEquipe] = useState<CollaborateurPublic[]>([]);
  /** null = « peu importe » (premier employé disponible) */
  const [praticien, setPraticien] = useState<CollaborateurPublic | null>(null);
  const [chargementEquipe, setChargementEquipe] = useState(false);
  const [dateChoisie, setDateChoisie] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [creneauChoisi, setCreneauChoisi] = useState<string | null>(null);
  const [creneaux, setCreneaux] = useState<CreneauPublic[]>([]);
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [creneauxEnChargement, setCreneauxEnChargement] = useState(false);
  const conteneurRef = useRef<HTMLDivElement>(null);
  const premierRendu = useRef(true);

  // À chaque changement d'étape, le focus va sur le titre : l'utilisateur au clavier
  // ou au lecteur d'écran sait où il en est.
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    conteneurRef.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [etape]);

  useEffect(() => {
    if (!serviceChoisi) return;
    const serviceId = serviceChoisi.id;

    async function chargerDisponibilites() {
      setErreur(null);
      setCreneauxEnChargement(true);
      const resultat = await chargerCreneauxPublics({
        slug,
        serviceId,
        date: dateChoisie,
        collaborateurId: praticien?.id ?? null,
      });
      setCreneauxEnChargement(false);
      if (!resultat.success) {
        setCreneaux([]);
        setErreur(resultat.error ?? t("reservation.indisponibles"));
        return;
      }
      setCreneaux(resultat.creneaux);
    }

    chargerDisponibilites();
  }, [serviceChoisi, slug, dateChoisie, praticien, t]);

  async function choisirService(service: Service) {
    setServiceChoisi(service);
    setPraticien(null);
    setChargementEquipe(true);
    const membres = await chargerCollaborateursPublics(slug, service.id).catch(() => []);
    setChargementEquipe(false);
    setEquipe(membres);
    // L'étape « Avec qui ? » n'apparaît que s'il y a vraiment un choix à faire.
    setEtape(membres.length >= 2 ? "praticien" : "creneau");
  }

  function choisirPraticien(membre: CollaborateurPublic | null) {
    setPraticien(membre);
    setEtape("creneau");
  }

  function choisirCreneau(heure: string) {
    setCreneauChoisi(heure);
    setEtape("coordonnees");
  }

  async function confirmerReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceChoisi || !creneauChoisi || envoiEnCours) return;
    setErreur(null);

    const input = {
      slug,
      serviceId: serviceChoisi.id,
      date: dateChoisie,
      heure: creneauChoisi,
      clientNom: nom,
      clientTelephone: numeroInternational(telephone, infosPays.indicatif, infosPays.garderZero),
      collaborateurId: praticien?.id ?? null,
    };
    const validation = reservationSchema.safeParse(input);
    if (!validation.success) {
      setErreur(t(validation.error.issues[0]?.message ?? "reservation.infosInvalides"));
      return;
    }

    setEnvoiEnCours(true);
    let resultat: Awaited<ReturnType<typeof creerReservation>>;
    try {
      resultat = await creerReservation(input);
    } catch {
      resultat = { success: false, error: t("reservation.connexionImpossible") };
    }
    setEnvoiEnCours(false);

    if (!resultat.success) {
      setErreur(resultat.error ?? t("reservation.erreurGenerique"));
      return;
    }

    setEtape("confirme");
  }

  const ETAPES: Etape[] =
    equipe.length >= 2
      ? ["service", "praticien", "creneau", "coordonnees", "confirme"]
      : ["service", "creneau", "coordonnees", "confirme"];
  const indexEtape = ETAPES.indexOf(etape);

  return (
    <div className="booking-shell" ref={conteneurRef}>
      <div className="booking-carte">
        {etape !== "confirme" && (
          <Pill cheval="gauche" teinte="teal">
            {t("reservation.etapeSur", { etape: indexEtape + 1, total: ETAPES.length - 1 })}
          </Pill>
        )}
        <div
          className="step-dots"
          role="progressbar"
          aria-label={t("reservation.progression")}
          aria-valuemin={1}
          aria-valuemax={ETAPES.length}
          aria-valuenow={indexEtape + 1}
          aria-valuetext={t("reservation.progressionTexte", { etape: indexEtape + 1, total: ETAPES.length })}
        >
          {ETAPES.map((s, i) => (
            <span key={s} className={i <= indexEtape ? "active" : ""} aria-hidden="true" />
          ))}
        </div>

        {etape === "service" && (
          <div key="service" className="booking-step">
            <h2 tabIndex={-1}>{t("reservation.choisirService")}</h2>
            {services.length === 0 && <p className="no-creneaux">{t("reservation.aucunService")}</p>}
            {services.map((service, i) => (
              <button
                key={service.id}
                type="button"
                className="service-card booking-stagger"
                style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
                disabled={chargementEquipe}
                aria-busy={chargementEquipe && serviceChoisi?.id === service.id}
                onClick={() => choisirService(service)}
              >
                <span className="nom">{service.nom}</span>
                <span className="meta">
                  {t("reservation.minutes", { n: service.duree_minutes })}{" "}
                  <span className="prix">{service.prix} $</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {etape === "praticien" && serviceChoisi && (
          <div key="praticien" className="booking-step">
            <button type="button" className="btn-retour" onClick={() => setEtape("service")}>
              <ArrowLeftIcon size={18} className="icone-sens" style={{ marginInlineEnd: 8 }} />
              {t("reservation.changerService")}
            </button>
            <h2 tabIndex={-1}>{t("reservation.avecQui")}</h2>
            <button type="button" className="service-card praticien-carte" onClick={() => choisirPraticien(null)}>
              <span className="praticien-avatar praticien-avatar-libre" aria-hidden="true">
                ★
              </span>
              <span className="nom">{t("reservation.peuImporte")}</span>
              <span className="meta">{t("reservation.peuImporteDetail")}</span>
            </button>
            {equipe.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className="service-card praticien-carte booking-stagger"
                style={{ animationDelay: `${Math.min(i + 1, 6) * 50}ms` }}
                onClick={() => choisirPraticien(m)}
              >
                <span className="praticien-avatar" style={{ background: m.couleur }} aria-hidden="true">
                  {m.nom.charAt(0).toUpperCase()}
                </span>
                <span className="nom">{m.nom}</span>
              </button>
            ))}
          </div>
        )}

        {etape === "creneau" && serviceChoisi && (
          <div key="creneau" className="booking-step">
            <button
              type="button"
              className="btn-retour"
              onClick={() => setEtape(equipe.length >= 2 ? "praticien" : "service")}
            >
              <ArrowLeftIcon size={18} className="icone-sens" style={{ marginInlineEnd: 8 }} />
              {equipe.length >= 2 ? t("reservation.changerPersonne") : t("reservation.changerService")}
            </button>
            <h2 tabIndex={-1}>{t("reservation.quand")}</h2>
            {praticien && <p className="praticien-rappel">{t("reservation.avec", { nom: praticien.nom })}</p>}

            <label htmlFor="reservation-date" className="sr-only">
              {t("reservation.dateRdv")}
            </label>
            <input
              id="reservation-date"
              type="date"
              className="date-picker"
              value={dateChoisie}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(e) => setDateChoisie(e.target.value)}
            />

            {creneauxEnChargement ? (
              <div
                className="creneaux-grid"
                role="status"
                aria-busy="true"
                aria-label={t("reservation.chargementCreneaux")}
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <span key={i} className="creneau-skeleton" />
                ))}
              </div>
            ) : creneaux.filter((c) => c.disponible).length === 0 ? (
              <>
                <p className="no-creneaux">{t("reservation.aucunCreneau")}</p>
                {/* Journée ouverte mais complète : proposer la liste d'attente. */}
                {creneaux.length > 0 && !erreur && (
                  <ListeAttente
                    key={dateChoisie}
                    slug={slug}
                    serviceId={serviceChoisi.id}
                    date={dateChoisie}
                    collaborateurId={praticien?.id ?? null}
                    pays={infosPays}
                    nomInitial={nom}
                    telephoneInitial={telephone}
                  />
                )}
              </>
            ) : (
              <div className="creneaux-grid" role="group" aria-label={t("reservation.creneauxDisponibles")}>
                {creneaux
                  .filter((c) => c.disponible)
                  .map((c, i) => (
                    <button
                      key={c.heure}
                      type="button"
                      aria-label={t("reservation.reserverA", { heure: c.heure })}
                      className="creneau-btn booking-stagger"
                      style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                      onClick={() => choisirCreneau(c.heure)}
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
          </div>
        )}

        {etape === "coordonnees" && serviceChoisi && creneauChoisi && (
          <form key="coordonnees" onSubmit={confirmerReservation} className="booking-step">
            <button type="button" className="btn-retour" onClick={() => setEtape("creneau")}>
              <ArrowLeftIcon size={18} className="icone-sens" style={{ marginInlineEnd: 8 }} />
              {t("reservation.changerCreneau")}
            </button>

            <div className="recap-rdv recap-rdv-affiche">
              <span className="recap-rdv-etiquette">{t("reservation.votreRdv")}</span>
              <div className="service-nom">
                {serviceChoisi.nom}
                {praticien ? ` · ${t("reservation.avecNom", { nom: praticien.nom })}` : ""}
              </div>
              <div className="datetime mono">
                {new Date(`${dateChoisie}T12:00:00`).toLocaleDateString(locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}{" "}
                · {creneauChoisi}
              </div>
            </div>

            <div className="champ">
              <label htmlFor="reservation-nom">{t("reservation.nomComplet")}</label>
              <input
                id="reservation-nom"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="champ">
              <label htmlFor="reservation-tel">{t("reservation.numeroWhatsapp")}</label>
              <input
                id="reservation-tel"
                type="tel"
                autoComplete="tel"
                placeholder={exempleNumero(infosPays.indicatif)}
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                required
              />
            </div>

            {erreur && (
              <p className="erreur-msg" role="alert">
                {erreur}
              </p>
            )}

            <button type="submit" className="btn-confirmer" disabled={envoiEnCours}>
              {envoiEnCours ? t("reservation.confirmationEnCours") : t("reservation.confirmer")}
            </button>
          </form>
        )}

        {etape === "confirme" && (
          <div key="confirme" className="confirmation-wrap booking-step">
            <div className="confirmation-check">
              <CheckIcon size={48} />
            </div>
            <h2 tabIndex={-1}>{t("reservation.cestNote")}</h2>
            <p className="confirmation-sub">{t("reservation.vousAttend", { commerce })}</p>

            <span className="confirmation-apercu-titre">{t("reservation.apercuRappel")}</span>
            <Telephone
              className="confirmation-telephone whatsapp-bubble-enter"
              description={t("reservation.apercuDescription", {
                service: serviceChoisi?.nom ?? "",
                heure: creneauChoisi ?? "",
              })}
            >
              <ApercuWhatsApp
                t={t}
                commerce={commerce}
                client={nom.trim().split(/\s+/)[0] || ""}
                service={serviceChoisi?.nom ?? ""}
                quand={t("reservation.leJourA", {
                  jour: new Date(`${dateChoisie}T12:00:00`).toLocaleDateString(locale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }),
                  heure: creneauChoisi ?? "",
                })}
                heure={new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
                reponse={null}
              />
            </Telephone>
          </div>
        )}
      </div>
    </div>
  );
}
