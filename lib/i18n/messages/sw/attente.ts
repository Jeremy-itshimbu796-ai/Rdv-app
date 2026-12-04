import type { DictionnairePartiel } from "../../traduire";
import type { attente as source } from "../fr/attente";

export const attente: DictionnairePartiel<typeof source> = {
  complet: "Siku hiyo imejaa? Acha namba yako: biashara itakujulisha nafasi ikipatikana.",
  prevenir: "Nijulishe nafasi ikipatikana",
  explication: "Utawasiliana nawe kwenye WhatsApp kama nafasi itapatikana siku hiyo. Hii bado si miadi.",
  valider: "Niandikishe kwenye orodha ya kusubiri",
  envoi: "Inaandikisha…",
  inscrit: "Imefanyika! Uko kwenye orodha ya kusubiri. Biashara itakuandikia kwenye WhatsApp nafasi ikipatikana.",
  erreurs: {
    pleine: "Orodha ya kusubiri ya siku hii imejaa. Jaribu tarehe nyingine.",
    generique: "Usajili haukuweza kuhifadhiwa. Tafadhali jaribu tena.",
    introuvable: "Usajili haupatikani.",
    miseAJour: "Usajili huu haukuweza kusasishwa.",
  },
  pro: {
    titre: "Orodha ya kusubiri",
    intro:
      "Wateja waliokosa nafasi hujiandikisha hapa. Nafasi ikipatikana tu, wajulishe kwenye WhatsApp: wa kwanza kuweka miadi anaipata.",
    vide: "Hakuna mtu kwenye orodha ya kusubiri. Siku ikijaa, wateja wako wanaweza kujiandikisha kupitia ukurasa wako wa miadi.",
    placesLibres: { un: "Nafasi {n} iko wazi sasa", autre: "Nafasi {n} ziko wazi sasa" },
    complet: "Bado imejaa",
    message: "Habari {prenom}, nafasi imepatikana kwa {commerce} tarehe {jour}. Weka miadi haraka hapa: {lien}",
    prevenir: "Julisha kwenye WhatsApp",
    prevenirEncore: "Julisha tena",
    prevenuLe: "Amejulishwa {date}",
    aReserve: "Ameweka miadi",
    reserveOk: "Usajili umewekwa alama: ameweka miadi.",
    retirer: "Ondoa",
    retireOk: "Usajili umeondolewa kwenye orodha.",
    agenda: {
      un: "Mteja {n} kwenye orodha ya kusubiri kipindi hiki → Tazama",
      autre: "Wateja {n} kwenye orodha ya kusubiri kipindi hiki → Tazama",
    },
  },
};
