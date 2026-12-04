/** Liste d'attente (page publique et tableau de bord). */
export const attente = {
  complet: "Complet ce jour-là ? Laissez votre numéro : le commerce vous prévient si une place se libère.",
  prevenir: "Me prévenir si une place se libère",
  explication:
    "Vous serez contacté sur WhatsApp si un créneau se libère ce jour-là. Ce n’est pas encore une réservation.",
  valider: "M’inscrire sur la liste d’attente",
  envoi: "Inscription…",
  inscrit:
    "C’est noté ! Vous êtes sur la liste d’attente. Le commerce vous écrira sur WhatsApp si une place se libère.",
  erreurs: {
    pleine: "La liste d’attente de ce jour est complète. Essayez une autre date.",
    generique: "L’inscription n’a pas pu être enregistrée. Veuillez réessayer.",
    introuvable: "Inscription introuvable.",
    miseAJour: "Impossible de mettre à jour cette inscription.",
  },
  pro: {
    titre: "Liste d’attente",
    intro:
      "Les clients qui n’ont pas trouvé de place s’inscrivent ici. Dès qu’un créneau se libère, prévenez-les sur WhatsApp : le premier qui réserve l’obtient.",
    vide: "Personne en liste d’attente. Quand une journée est complète, vos clients peuvent s’y inscrire depuis votre page de réservation.",
    placesLibres: { un: "{n} place libre maintenant", autre: "{n} places libres maintenant" },
    complet: "Toujours complet",
    message: "Bonjour {prenom}, une place s’est libérée chez {commerce} le {jour}. Réservez vite ici : {lien}",
    prevenir: "Prévenir sur WhatsApp",
    prevenirEncore: "Prévenir à nouveau",
    prevenuLe: "Prévenu le {date}",
    aReserve: "A réservé",
    reserveOk: "Inscription marquée comme réservée.",
    retirer: "Retirer",
    retireOk: "Inscription retirée de la liste.",
    agenda: {
      un: "{n} client en liste d’attente sur cette période → Voir",
      autre: "{n} clients en liste d’attente sur cette période → Voir",
    },
  },
};
