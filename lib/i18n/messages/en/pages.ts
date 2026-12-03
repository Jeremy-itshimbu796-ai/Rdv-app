import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/pages";

export const avisPro: DictionnairePartiel<typeof fr.avisPro> = {
  titre: "Client reviews",
  intro: "Clients rate their visit from their appointment link. Published reviews appear on your booking page.",
  voirPage: "View on my page ↗",
  aucun:
    "No reviews yet. After a visit, mark the appointment “Client came” in the calendar, then tap “Ask for a review on WhatsApp”.",
  nombre: { un: "{n} review", autre: "{n} reviews" },
  repartition: "Rating breakdown",
  surCinq: "{note} out of 5",
  sansCommentaire: "No comment.",
  masque: "Review hidden from your page.",
  visible: "Review visible again.",
  masquer: "Hide from my page",
  afficher: "Show on my page",
  erreurs: {
    introuvable: "Review not found.",
    modification: "This review couldn’t be updated.",
    lienHttps: "The link must start with https://",
    reglages: "Invalid settings.",
    enregistrement: "These settings couldn’t be saved. Please try again.",
  },
};

export const stats: DictionnairePartiel<typeof fr.stats> = {
  titre: "Statistics",
  sousTitre: "Appointments over the last {periode} (your business time).",
  periode: "Period",
  periodes: "30 days|3 months|12 months",
  aucun: "No appointments in this period yet. Statistics will appear after your first visits.",
  chiffre: "Revenue (completed visits)",
  panier: "Average spend: {montant}",
  rdv: "Appointments",
  venus: "{venus} came · {aVenir} upcoming",
  tauxAbsence: "No-show rate",
  absences: { un: "{n} no-show · {annulations} cancellations", autre: "{n} no-shows · {annulations} cancellations" },
  enLigne: "Online bookings",
  duTotal: "of all appointments",
  clients: "Clients",
  clientsDetail: "{nouveaux} new · {fideles} came back 2 times or more",
  conseil:
    "💡 Over 15% no-shows: check that WhatsApp reminders are on (Pro plan) and mark “Client didn’t come” in the calendar to follow up with those clients.",
  evolution: "Trend",
  prestations: "Most requested services",
  jours: "Busiest days",
  heures: "Most requested hours",
  heure: "{h}:00",
};

export const partager: DictionnairePartiel<typeof fr.partager> = {
  titre: "Share my page",
  intro: "Print the poster for your shop window or counter: your clients scan the QR code and book in 30 seconds.",
  apercu: "Preview of the poster to print",
  accroche: "Book your appointment online",
  sousTitre: "24/7 · no account · WhatsApp confirmation and reminder",
  etapes: "Open your camera|Point at the QR code|Choose your time slot",
  propulse: "Powered by TonApp",
  scannez: "Scan me",
  imprimer: "Print the poster",
  whatsapp: "Share on WhatsApp",
  message: "Hello! You can now book with {nom} directly online, 24/7: {url}",
  telecharger: "Download the QR code",
  copie: "Link copied!",
  copier: "Copy link",
};
