/**
 * Textes de TonApp en français : la langue source. Toute nouvelle clé s'ajoute ICI d'abord,
 * puis dans les autres langues (le test « i18n » signale les traductions manquantes).
 * Variables entre accolades : {nom}. Ne pas les traduire.
 */
export const fr = {
  commun: {
    langue: "Langue",
    choisirLangue: "Choisir la langue",
    seConnecter: "Se connecter",
    essaiGratuit: "Essai gratuit",
    accueilTonApp: "TonApp, accueil",
  },
  accueil: {
    navCompte: "Compte",
    hero: {
      pastille: "Rappels WhatsApp automatiques",
      titreAvant: "Vos rendez-vous,",
      titreMot: "confirmés.",
      titreApres: "Vos clients, rappelés tout seuls.",
      intro:
        "TonApp donne à votre activité une page de réservation simple, et envoie à chaque client la confirmation et le rappel sur WhatsApp. Moins d’oublis, moins d’appels.",
      ctaEssai: "Démarrer mon essai de 14 jours",
      ctaDecouvrir: "Comment ça marche",
      garantieEssai: "14 jours d’essai gratuit",
      garantieInstallation: "Vos clients n’ont rien à installer",
      garantieAfrique: "Pensé pour l’Afrique",
      descriptionTelephone: "Exemple : rappel WhatsApp reçu par une cliente la veille de son rendez-vous.",
      carteConfirme: "Confirmé",
      carteDetail: "Tresses · demain 10:00",
    },
    etapes: {
      titreAvant: "Tout se fait en",
      titreMot: "3 étapes",
      etape: "Étape {numero}",
      lienTitre: "Partagez votre lien",
      lienTexte: "Votre page de réservation tient dans un lien : bio Instagram, statut WhatsApp, affiche QR code.",
      reserveTitre: "Le client réserve seul",
      reserveTexte: "Il choisit la prestation et l’heure, laisse son numéro. Aucun compte à créer, aucun appel.",
      rappelTitre: "TonApp le rappelle",
      rappelTexte: "Confirmation immédiate, puis rappel WhatsApp avant le rendez-vous. Vous, vous travaillez.",
    },
    metiers: {
      pastille: "Pour les indépendants",
      titreDebut: "Une petite équipe, une",
      titreSouligne: "grande impression",
      titreFin: ".",
      recherche: "Mon métier…",
      convient: "TonApp convient notamment à : {liste}.",
      liste: "Coiffure & tresses|Barbier|Onglerie|Esthétique & massage|Photographe|Coach sportif",
      fonctionAgenda: "Agenda du jour, de la semaine, par employé",
      fonctionFiches: "Fiches clients et historique des visites",
      fonctionVenir: "Bloc « Comment venir » avec itinéraire et carte",
      fonctionAvis: "Demande d’avis après le rendez-vous",
      descriptionTelephone: "Exemple : l’agenda du jour dans le tableau de bord TonApp.",
      reservationsNuit: "réservations reçues cette nuit",
    },
    tarifs: {
      titreAvant: "Des prix",
      titreMot: "simples",
      titreApres: "Sans engagement, payable par Mobile Money ou carte.",
      plusChoisi: "Le plus choisi",
      parMois: "/ mois",
      soitParMois: "soit {montant} par mois",
      essayer: "Essayer 14 jours gratuitement",
      essentielAccroche: "Pour démarrer avec une gestion simple.",
      essentielAvantages:
        "Page de réservation en ligne illimitée|Services, horaires et agenda|Fiches clients|Rappel manuel (vous l’envoyez en un clic)",
      proAccroche: "Pour ne plus jamais penser aux rappels.",
      proAvantages:
        "Tout ce qui est inclus dans Essentiel|Rappels WhatsApp automatiques (24 h et 1 h avant)|Équipe : un agenda par employé|Statistiques et support prioritaire",
    },
    final: {
      titreAvant: "Votre porte est ouverte.",
      titreMot: "Prêt ?",
      texte: "Créez votre page en quelques minutes. Vos premiers clients peuvent réserver dès aujourd’hui.",
      cta: "Créer ma page de réservation",
    },
    contact: {
      titre: "Une question ?",
      texte: "Écrivez-nous sur WhatsApp ou appelez-nous.",
      ville: "Lubumbashi, RDC",
    },
    pied: {
      slogan: "TonApp — la réception de proximité, en mieux.",
      navigation: "Liens du pied de page",
      tarifs: "Tarifs",
    },
  },
};

/** Forme d'un dictionnaire de TonApp (déduite du français). */
export type Messages = typeof fr;
