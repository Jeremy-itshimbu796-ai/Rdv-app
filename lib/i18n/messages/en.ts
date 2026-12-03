import type { DictionnairePartiel } from "../traduire";
import type { Messages } from "./fr";

/** English. Missing keys fall back to French. */
export const en: DictionnairePartiel<Messages> = {
  commun: {
    langue: "Language",
    choisirLangue: "Choose language",
    seConnecter: "Log in",
    essaiGratuit: "Free trial",
    accueilTonApp: "TonApp, home",
  },
  accueil: {
    navCompte: "Account",
    hero: {
      pastille: "Automatic WhatsApp reminders",
      titreAvant: "Your appointments,",
      titreMot: "confirmed.",
      titreApres: "Your clients, reminded automatically.",
      intro:
        "TonApp gives your business a simple booking page and sends every client their confirmation and reminder on WhatsApp. Fewer no-shows, fewer phone calls.",
      ctaEssai: "Start my 14-day trial",
      ctaDecouvrir: "How it works",
      garantieEssai: "14-day free trial",
      garantieInstallation: "Nothing for your clients to install",
      garantieAfrique: "Built for Africa",
      descriptionTelephone: "Example: WhatsApp reminder received by a client the day before her appointment.",
      carteConfirme: "Confirmed",
      carteDetail: "Braids · tomorrow 10:00",
    },
    etapes: {
      titreAvant: "It all takes",
      titreMot: "3 steps",
      etape: "Step {numero}",
      lienTitre: "Share your link",
      lienTexte: "Your booking page fits in one link: Instagram bio, WhatsApp status, QR code poster.",
      reserveTitre: "Clients book on their own",
      reserveTexte: "They pick the service and the time, and leave their number. No account, no phone call.",
      rappelTitre: "TonApp reminds them",
      rappelTexte: "Instant confirmation, then a WhatsApp reminder before the appointment. You just do your work.",
    },
    metiers: {
      pastille: "For independents",
      titreDebut: "A small team, a",
      titreSouligne: "big impression",
      titreFin: ".",
      recherche: "My trade…",
      convient: "TonApp works well for: {liste}.",
      liste: "Hair & braids|Barber|Nail salon|Beauty & massage|Photographer|Fitness coach",
      fonctionAgenda: "Daily and weekly calendar, per staff member",
      fonctionFiches: "Client records and visit history",
      fonctionVenir: "“How to get here” with directions and map",
      fonctionAvis: "Review request after the appointment",
      descriptionTelephone: "Example: today’s calendar in the TonApp dashboard.",
      reservationsNuit: "bookings received overnight",
    },
    tarifs: {
      titreAvant: "Simple",
      titreMot: "pricing",
      titreApres: "No commitment. Pay by Mobile Money or card.",
      plusChoisi: "Most popular",
      parMois: "/ month",
      soitParMois: "i.e. {montant} per month",
      essayer: "Try free for 14 days",
      essentielAccroche: "To get started with simple scheduling.",
      essentielAvantages:
        "Unlimited online booking page|Services, opening hours and calendar|Client records|Manual reminder (send it in one tap)",
      proAccroche: "Never think about reminders again.",
      proAvantages:
        "Everything in Essentiel|Automatic WhatsApp reminders (24 h and 1 h before)|Team: one calendar per staff member|Statistics and priority support",
    },
    final: {
      titreAvant: "Your door is open.",
      titreMot: "Ready?",
      texte: "Create your page in a few minutes. Your first clients can book today.",
      cta: "Create my booking page",
    },
    contact: {
      titre: "Any questions?",
      texte: "Message us on WhatsApp or give us a call.",
      ville: "Lubumbashi, DR Congo",
    },
    pied: {
      slogan: "TonApp — your front desk, made better.",
      navigation: "Footer links",
      tarifs: "Pricing",
    },
  },
};
