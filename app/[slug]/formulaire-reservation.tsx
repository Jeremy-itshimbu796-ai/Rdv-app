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
        setErreur(resultat.error ?? "Les disponibilités sont indisponibles.");
        return;
      }
      setCreneaux(resultat.creneaux);
    }

    chargerDisponibilites();
  }, [serviceChoisi, slug, dateChoisie, praticien]);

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
      setErreur(validation.error.issues[0]?.message ?? "Les informations sont invalides.");
      return;
    }

    setEnvoiEnCours(true);
    let resultat: Awaited<ReturnType<typeof creerReservation>>;
    try {
      resultat = await creerReservation(input);
    } catch {
      resultat = { success: false, error: "Connexion impossible. Vérifiez votre réseau et réessayez." };
    }
    setEnvoiEnCours(false);

    if (!resultat.success) {
      setErreur(resultat.error ?? "Une erreur est survenue.");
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
            Étape {indexEtape + 1} sur {ETAPES.length - 1}
          </Pill>
        )}
        <div
          className="step-dots"
          role="progressbar"
          aria-label="Progression de la réservation"
          aria-valuemin={1}
          aria-valuemax={ETAPES.length}
          aria-valuenow={indexEtape + 1}
          aria-valuetext={`Étape ${indexEtape + 1} sur ${ETAPES.length}`}
        >
          {ETAPES.map((s, i) => (
            <span key={s} className={i <= indexEtape ? "active" : ""} aria-hidden="true" />
          ))}
        </div>

        {etape === "service" && (
          <div key="service" className="booking-step">
            <h2 tabIndex={-1}>Choisissez un service</h2>
            {services.length === 0 && (
              <p className="no-creneaux">Ce commerce n&apos;a pas encore ouvert de service à la réservation.</p>
            )}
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
                  {service.duree_minutes} min <span className="prix">{service.prix} $</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {etape === "praticien" && serviceChoisi && (
          <div key="praticien" className="booking-step">
            <button type="button" className="btn-retour" onClick={() => setEtape("service")}>
              <ArrowLeftIcon size={18} style={{ marginRight: 8 }} />
              Changer de service
            </button>
            <h2 tabIndex={-1}>Avec qui ?</h2>
            <button type="button" className="service-card praticien-carte" onClick={() => choisirPraticien(null)}>
              <span className="praticien-avatar praticien-avatar-libre" aria-hidden="true">
                ★
              </span>
              <span className="nom">Peu importe</span>
              <span className="meta">Le premier disponible : plus de créneaux proposés</span>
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
              <ArrowLeftIcon size={18} style={{ marginRight: 8 }} />
              {equipe.length >= 2 ? "Changer de personne" : "Changer de service"}
            </button>
            <h2 tabIndex={-1}>Quand ça vous arrange ?</h2>
            {praticien && <p className="praticien-rappel">Avec {praticien.nom}</p>}

            <label htmlFor="reservation-date" className="sr-only">
              Date du rendez-vous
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
              <div className="creneaux-grid" role="status" aria-busy="true" aria-label="Chargement des créneaux">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span key={i} className="creneau-skeleton" />
                ))}
              </div>
            ) : creneaux.filter((c) => c.disponible).length === 0 ? (
              <p className="no-creneaux">Aucun créneau disponible ce jour-là.</p>
            ) : (
              <div className="creneaux-grid" role="group" aria-label="Créneaux disponibles">
                {creneaux
                  .filter((c) => c.disponible)
                  .map((c, i) => (
                    <button
                      key={c.heure}
                      type="button"
                      aria-label={`Réserver à ${c.heure}`}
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
              <ArrowLeftIcon size={18} style={{ marginRight: 8 }} />
              Changer de créneau
            </button>

            <div className="recap-rdv recap-rdv-affiche">
              <span className="recap-rdv-etiquette">Votre rendez-vous</span>
              <div className="service-nom">
                {serviceChoisi.nom}
                {praticien ? ` · avec ${praticien.nom}` : ""}
              </div>
              <div className="datetime mono">
                {new Date(`${dateChoisie}T12:00:00`).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}{" "}
                · {creneauChoisi}
              </div>
            </div>

            <div className="champ">
              <label htmlFor="reservation-nom">Nom complet</label>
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
              <label htmlFor="reservation-tel">Numéro WhatsApp</label>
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
              {envoiEnCours ? "Confirmation en cours…" : "Confirmer le rendez-vous"}
            </button>
          </form>
        )}

        {etape === "confirme" && (
          <div key="confirme" className="confirmation-wrap booking-step">
            <div className="confirmation-check">
              <CheckIcon size={48} />
            </div>
            <h2 tabIndex={-1}>C&apos;est noté !</h2>
            <p className="confirmation-sub">
              {commerce} vous attend. Vous recevrez un rappel sur WhatsApp avant votre rendez-vous.
            </p>

            <span className="confirmation-apercu-titre">Aperçu du rappel</span>
            <Telephone
              className="confirmation-telephone whatsapp-bubble-enter"
              description={`Aperçu du rappel WhatsApp que vous recevrez pour « ${serviceChoisi?.nom ?? ""} » à ${creneauChoisi ?? ""}.`}
            >
              <ApercuWhatsApp
                commerce={commerce}
                client={nom.trim().split(/\s+/)[0] || ""}
                service={serviceChoisi?.nom ?? ""}
                quand={`le ${new Date(`${dateChoisie}T12:00:00`).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })} à ${creneauChoisi ?? ""}`}
                heure={new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                reponse={null}
              />
            </Telephone>
          </div>
        )}
      </div>
    </div>
  );
}
