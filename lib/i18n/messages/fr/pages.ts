/** Avis, statistiques, partage de la page. */
export const avisPro = {
  titre: "Avis clients",
  intro:
    "Les clients notent leur visite depuis leur lien de rendez-vous. Les avis publiés apparaissent sur votre page de réservation.",
  voirPage: "Voir sur ma page ↗",
  aucun:
    "Pas encore d’avis. Après une visite, marquez le rendez-vous « Client venu » dans l’agenda puis touchez « Demander un avis sur WhatsApp ».",
  nombre: { un: "{n} avis", autre: "{n} avis" },
  repartition: "Répartition des notes",
  surCinq: "{note} sur 5",
  sansCommentaire: "Sans commentaire.",
  masque: "Avis masqué de votre page.",
  visible: "Avis de nouveau visible.",
  masquer: "Masquer de ma page",
  afficher: "Afficher sur ma page",
  erreurs: {
    introuvable: "Avis introuvable.",
    modification: "Impossible de modifier cet avis.",
    lienHttps: "Le lien doit commencer par https://",
    reglages: "Réglages invalides.",
    enregistrement: "Impossible d’enregistrer ces réglages. Veuillez réessayer.",
  },
};

export const stats = {
  titre: "Statistiques",
  sousTitre: "Rendez-vous passés des {periode} derniers (heure de votre commerce).",
  periode: "Période",
  periodes: "30 jours|3 mois|12 mois",
  aucun: "Pas encore de rendez-vous sur cette période. Les statistiques apparaîtront dès vos premières visites.",
  chiffre: "Chiffre d’affaires (visites terminées)",
  panier: "Panier moyen : {montant}",
  rdv: "Rendez-vous",
  venus: "{venus} venus · {aVenir} à venir",
  tauxAbsence: "Taux d’absence",
  absences: { un: "{n} absence · {annulations} d’annulations", autre: "{n} absences · {annulations} d’annulations" },
  enLigne: "Réservations en ligne",
  duTotal: "du total des rendez-vous",
  clients: "Clients",
  clientsDetail: "{nouveaux} nouveaux · {fideles} revenus 2 fois ou plus",
  conseil:
    "💡 Plus de 15 % d’absences : vérifiez que les rappels WhatsApp sont actifs (formule Pro) et pensez à marquer « Client absent » dans l’agenda pour suivre les clients concernés.",
  evolution: "Évolution",
  prestations: "Prestations les plus demandées",
  jours: "Jours les plus chargés",
  heures: "Heures les plus demandées",
  heure: "{h} h",
};

export const partager = {
  titre: "Partager ma page",
  intro:
    "Imprimez l’affiche pour votre vitrine ou votre comptoir : vos clients scannent le QR code et réservent en 30 secondes.",
  apercu: "Aperçu de l’affiche à imprimer",
  accroche: "Réservez votre rendez-vous en ligne",
  sousTitre: "24 h/24 · sans compte · confirmation et rappel sur WhatsApp",
  etapes: "Ouvrez l’appareil photo|Visez le QR code|Choisissez votre créneau",
  propulse: "Propulsé par TonApp",
  scannez: "Scannez-moi",
  imprimer: "Imprimer l’affiche",
  whatsapp: "Partager sur WhatsApp",
  message: "Bonjour ! Vous pouvez désormais réserver chez {nom} directement en ligne, 24 h/24 : {url}",
  telecharger: "Télécharger le QR code",
  copie: "Lien copié !",
  copier: "Copier le lien",
};
