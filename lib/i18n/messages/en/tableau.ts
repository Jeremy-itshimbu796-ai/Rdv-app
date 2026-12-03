import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/tableau";

export const tableau: DictionnairePartiel<typeof fr.tableau> = {
  bonjour: "Hello, {nom}",
  aucunAujourdhui: "No appointments today.",
  rdvAujourdhui: { un: "{n} appointment today", autre: "{n} appointments today" },
  dontAVenir: ", {n} still to come",
  ouvrirAgenda: "Open calendar",
  plusRdv: "+ Appointment",
  statAujourdhui: "Today",
  statSemaine: "This week",
  statNouveaux: "New clients (30 d)",
  statAbsences: "No-shows (30 d)",
  titreAujourdhui: "Today",
  journeeLibre: "Free day so far.",
  ajouterRdv: "Add an appointment",
  sansPrestation: "No specific service",
  enLigne: " · online",
  etapes: {
    prestations: "Add your services",
    prestationsDetail: "Name, duration and price.",
    horaires: "Set your opening hours",
    horairesDetail: "The time slots offered depend on them.",
    logo: "Add your logo",
    logoDetail: "Your page inspires trust.",
    rdv: "Add an appointment to the calendar",
    rdvDetail: "Even those booked by phone.",
    enLigne: "Get a first online booking",
    enLigneDetail: "Share your link on WhatsApp.",
  },
  demarrage: {
    titre: "Get started with TonApp",
    progres: { un: "{n} of {total} steps done", autre: "{n} of {total} steps done" },
    masquer: "Hide",
    progression: "Setup progress",
    termine: "Done",
    faire: "Do it →",
  },
};

export const statuts: DictionnairePartiel<typeof fr.statuts> = {
  rdv: { confirme: "Confirmed", annule: "Cancelled", termine: "Completed", no_show: "No-show" },
  paiement: {
    pending: "Pending",
    successful: "Successful",
    failed: "Failed",
    cancelled: "Cancelled",
    refunded: "Refunded",
  },
};
