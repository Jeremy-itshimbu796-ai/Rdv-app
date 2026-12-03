/** Accueil du tableau de bord, démarrage guidé, statuts partagés. */
export const tableau = {
  bonjour: "Bonjour, {nom}",
  aucunAujourdhui: "Aucun rendez-vous aujourd’hui.",
  rdvAujourdhui: { un: "{n} rendez-vous aujourd’hui", autre: "{n} rendez-vous aujourd’hui" },
  dontAVenir: ", dont {n} à venir",
  ouvrirAgenda: "Ouvrir l’agenda",
  plusRdv: "+ Rendez-vous",
  statAujourdhui: "Aujourd’hui",
  statSemaine: "Cette semaine",
  statNouveaux: "Nouveaux clients (30 j)",
  statAbsences: "Absences (30 j)",
  titreAujourdhui: "Aujourd’hui",
  journeeLibre: "Journée libre pour l’instant.",
  ajouterRdv: "Ajouter un rendez-vous",
  sansPrestation: "Sans prestation précise",
  enLigne: " · en ligne",
  etapes: {
    prestations: "Ajouter vos prestations",
    prestationsDetail: "Nom, durée et prix.",
    horaires: "Régler vos horaires d’ouverture",
    horairesDetail: "Les créneaux proposés en dépendent.",
    logo: "Ajouter votre logo",
    logoDetail: "Votre page inspire confiance.",
    rdv: "Noter un rendez-vous dans l’agenda",
    rdvDetail: "Même ceux pris par téléphone.",
    enLigne: "Recevoir une première réservation en ligne",
    enLigneDetail: "Partagez votre lien sur WhatsApp.",
  },
  demarrage: {
    titre: "Bien démarrer avec TonApp",
    progres: { un: "{n} étape sur {total} terminée", autre: "{n} étapes sur {total} terminées" },
    masquer: "Masquer",
    progression: "Progression de la configuration",
    termine: "Terminé",
    faire: "Faire →",
  },
};

export const statuts = {
  rdv: { confirme: "Confirmé", annule: "Annulé", termine: "Terminé", no_show: "Absent" },
  paiement: {
    pending: "En attente",
    successful: "Réussi",
    failed: "Échoué",
    cancelled: "Annulé",
    refunded: "Remboursé",
  },
};
