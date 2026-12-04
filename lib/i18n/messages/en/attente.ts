import type { DictionnairePartiel } from "../../traduire";
import type { attente as source } from "../fr/attente";

export const attente: DictionnairePartiel<typeof source> = {
  complet: "Fully booked that day? Leave your number: the business will let you know if a spot opens up.",
  prevenir: "Let me know if a spot opens up",
  explication: "You’ll be contacted on WhatsApp if a time slot opens up that day. This isn’t a booking yet.",
  valider: "Join the waiting list",
  envoi: "Joining…",
  inscrit: "Done! You’re on the waiting list. The business will message you on WhatsApp if a spot opens up.",
  erreurs: {
    pleine: "The waiting list for this day is full. Try another date.",
    generique: "Your request couldn’t be saved. Please try again.",
    introuvable: "Entry not found.",
    miseAJour: "This entry couldn’t be updated.",
  },
  pro: {
    titre: "Waiting list",
    intro:
      "Clients who couldn’t find a spot sign up here. As soon as a time slot opens up, let them know on WhatsApp: the first to book gets it.",
    vide: "Nobody on the waiting list. When a day is fully booked, your clients can sign up from your booking page.",
    placesLibres: { un: "{n} spot free now", autre: "{n} spots free now" },
    complet: "Still fully booked",
    message: "Hello {prenom}, a spot has opened up at {commerce} on {jour}. Book quickly here: {lien}",
    prevenir: "Notify on WhatsApp",
    prevenirEncore: "Notify again",
    prevenuLe: "Notified on {date}",
    aReserve: "Booked",
    reserveOk: "Entry marked as booked.",
    retirer: "Remove",
    retireOk: "Entry removed from the list.",
    agenda: {
      un: "{n} client on the waiting list for this period → View",
      autre: "{n} clients on the waiting list for this period → View",
    },
  },
};
