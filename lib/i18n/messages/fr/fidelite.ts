/** Fidélité et relances (paramètres, fiche client, clients à relancer). */
export const fidelite = {
  recompenseDefaut: "une visite offerte",
  erreurs: {
    enregistrement: "Les réglages de fidélité n’ont pas pu être enregistrés.",
    aucuneRecompense: "Ce client n’a pas de récompense à recevoir.",
    miseAJour: "La mise à jour n’a pas pu être enregistrée. Veuillez réessayer.",
    recompenseLongue: "La récompense doit faire 120 caractères maximum.",
  },
  reglages: {
    titre: "Fidélité et relances",
    sousTitre: "Récompensez vos clients fidèles et faites revenir ceux qui ne viennent plus.",
    carte: "Carte de fidélité",
    carteAide: "Chaque rendez-vous terminé compte comme une visite. Vous voyez la carte sur la fiche de chaque client.",
    activer: "Activer la carte de fidélité",
    seuil: "Une récompense toutes les",
    seuilOption: "{n} visites",
    recompense: "Récompense",
    recompenseExemple: "Ex. : la 10e coupe offerte, –50 % sur un soin…",
    relance: "Relancer un client absent depuis",
    relanceOption: "{n} jours",
    relanceAide:
      "Les clients concernés apparaissent dans Clients → Clients à relancer, avec un message WhatsApp prêt à envoyer.",
  },
  carte: {
    titre: "Carte de fidélité",
    compte: "{n} / {total} visites",
    gagnees: { un: "{n} récompense à offrir :", autre: "{n} récompenses à offrir :" },
    restantes: { un: "Encore {n} visite avant : {recompense}", autre: "Encore {n} visites avant : {recompense}" },
    offrir: "Récompense offerte",
    offerteOk: "Récompense notée comme offerte.",
    aOffrir: "Récompense de fidélité à offrir",
  },
  relance: {
    lien: "Clients à relancer",
    titre: "Clients à relancer",
    intro: {
      un: "Clients déjà venus, sans rendez-vous prévu, qui ne sont pas revenus depuis {n} jour. Envoyez-leur un petit message pour les faire revenir.",
      autre:
        "Clients déjà venus, sans rendez-vous prévu, qui ne sont pas revenus depuis {n} jours. Envoyez-leur un petit message pour les faire revenir.",
    },
    reglages: "Changer le délai",
    vide: "Aucun client à relancer pour l’instant. Bravo, vos clients reviennent !",
    message:
      "Bonjour {prenom}, cela fait un moment ! Toute l’équipe de {commerce} serait ravie de vous revoir. Réservez en un clic : {lien}",
    messageGagnee: "Bonne nouvelle : votre récompense de fidélité vous attend ({recompense}).",
    messageCarte: {
      un: "Plus que {n} visite avant votre récompense : {recompense}.",
      autre: "Plus que {n} visites avant votre récompense : {recompense}.",
    },
    relancer: "Relancer sur WhatsApp",
    relancerEncore: "Relancer à nouveau",
    derniereVisite: "Dernière visite : {date}",
    ilYa: { un: "il y a {n} jour", autre: "il y a {n} jours" },
    relanceLe: "Relancé le {date}",
  },
};
