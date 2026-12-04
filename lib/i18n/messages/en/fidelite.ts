import type { DictionnairePartiel } from "../../traduire";
import type { fidelite as source } from "../fr/fidelite";

export const fidelite: DictionnairePartiel<typeof source> = {
  recompenseDefaut: "a free visit",
  erreurs: {
    enregistrement: "Loyalty settings couldn’t be saved.",
    aucuneRecompense: "This client has no reward to receive.",
    miseAJour: "The update couldn’t be saved. Please try again.",
    recompenseLongue: "The reward must be 120 characters or fewer.",
  },
  reglages: {
    titre: "Loyalty and follow-ups",
    sousTitre: "Reward your loyal clients and win back those who stopped coming.",
    carte: "Loyalty card",
    carteAide: "Each completed appointment counts as a visit. You’ll see the card on each client’s page.",
    activer: "Turn on the loyalty card",
    seuil: "One reward every",
    seuilOption: "{n} visits",
    recompense: "Reward",
    recompenseExemple: "E.g. 10th haircut free, 50% off a treatment…",
    relance: "Follow up with a client absent for",
    relanceOption: "{n} days",
    relanceAide: "These clients appear in Clients → Clients to follow up, with a WhatsApp message ready to send.",
  },
  carte: {
    titre: "Loyalty card",
    compte: "{n} / {total} visits",
    gagnees: { un: "{n} reward to give:", autre: "{n} rewards to give:" },
    restantes: { un: "{n} more visit before: {recompense}", autre: "{n} more visits before: {recompense}" },
    offrir: "Reward given",
    offerteOk: "Reward marked as given.",
    aOffrir: "Loyalty reward to give",
  },
  relance: {
    lien: "Clients to follow up",
    titre: "Clients to follow up",
    intro: {
      un: "Clients who have visited before, have nothing booked and haven’t come back for {n} day. Send them a short message to bring them back.",
      autre:
        "Clients who have visited before, have nothing booked and haven’t come back for {n} days. Send them a short message to bring them back.",
    },
    reglages: "Change the delay",
    vide: "No clients to follow up right now. Well done, your clients keep coming back!",
    message:
      "Hello {prenom}, it’s been a while! The whole {commerce} team would love to see you again. Book in one click: {lien}",
    messageGagnee: "Good news: your loyalty reward is waiting for you ({recompense}).",
    messageCarte: {
      un: "Just {n} more visit until your reward: {recompense}.",
      autre: "Just {n} more visits until your reward: {recompense}.",
    },
    relancer: "Follow up on WhatsApp",
    relancerEncore: "Follow up again",
    derniereVisite: "Last visit: {date}",
    ilYa: { un: "{n} day ago", autre: "{n} days ago" },
    relanceLe: "Followed up on {date}",
  },
};
