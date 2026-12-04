import type { DictionnairePartiel } from "../../traduire";
import type { fidelite as source } from "../fr/fidelite";

export const fidelite: DictionnairePartiel<typeof source> = {
  recompenseDefaut: "ziara moja bure",
  erreurs: {
    enregistrement: "Mipangilio ya uaminifu haikuweza kuhifadhiwa.",
    aucuneRecompense: "Mteja huyu hana zawadi ya kupokea.",
    miseAJour: "Mabadiliko hayakuweza kuhifadhiwa. Tafadhali jaribu tena.",
    recompenseLongue: "Zawadi isizidi herufi 120.",
  },
  reglages: {
    titre: "Uaminifu na ukumbusho",
    sousTitre: "Wazawadie wateja wako waaminifu na uwarudishe wale walioacha kuja.",
    carte: "Kadi ya uaminifu",
    carteAide: "Kila miadi iliyokamilika inahesabiwa kama ziara moja. Utaona kadi kwenye ukurasa wa kila mteja.",
    activer: "Washa kadi ya uaminifu",
    seuil: "Zawadi moja kila",
    seuilOption: "ziara {n}",
    recompense: "Zawadi",
    recompenseExemple: "Mf.: kunyoa kwa 10 bure, punguzo la 50% kwenye huduma…",
    relance: "Mkumbushe mteja aliyekosekana kwa",
    relanceOption: "siku {n}",
    relanceAide:
      "Wateja hawa wanaonekana kwenye Wateja → Wateja wa kukumbusha, pamoja na ujumbe wa WhatsApp ulio tayari kutumwa.",
  },
  carte: {
    titre: "Kadi ya uaminifu",
    compte: "Ziara {n} / {total}",
    gagnees: { un: "Zawadi {n} ya kutoa:", autre: "Zawadi {n} za kutoa:" },
    restantes: { un: "Imebaki ziara {n} kabla ya: {recompense}", autre: "Zimebaki ziara {n} kabla ya: {recompense}" },
    offrir: "Zawadi imetolewa",
    offerteOk: "Zawadi imewekwa alama kuwa imetolewa.",
    aOffrir: "Zawadi ya uaminifu ya kutoa",
  },
  relance: {
    lien: "Wateja wa kukumbusha",
    titre: "Wateja wa kukumbusha",
    intro: {
      un: "Wateja waliowahi kuja, wasio na miadi, ambao hawajarudi kwa siku {n}. Watumie ujumbe mfupi ili warudi.",
      autre: "Wateja waliowahi kuja, wasio na miadi, ambao hawajarudi kwa siku {n}. Watumie ujumbe mfupi ili warudi.",
    },
    reglages: "Badilisha muda",
    vide: "Hakuna mteja wa kukumbusha kwa sasa. Hongera, wateja wako wanarudi!",
    message:
      "Habari {prenom}, ni muda sasa! Timu yote ya {commerce} ingefurahi kukuona tena. Weka miadi kwa kubofya mara moja: {lien}",
    messageGagnee: "Habari njema: zawadi yako ya uaminifu inakusubiri ({recompense}).",
    messageCarte: {
      un: "Imebaki ziara {n} tu kabla ya zawadi yako: {recompense}.",
      autre: "Zimebaki ziara {n} tu kabla ya zawadi yako: {recompense}.",
    },
    relancer: "Kumbusha kwenye WhatsApp",
    relancerEncore: "Kumbusha tena",
    derniereVisite: "Ziara ya mwisho: {date}",
    ilYa: { un: "siku {n} iliyopita", autre: "siku {n} zilizopita" },
    relanceLe: "Amekumbushwa {date}",
  },
};
