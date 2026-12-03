import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/pages";

export const avisPro: DictionnairePartiel<typeof fr.avisPro> = {
  titre: "Maoni ya wateja",
  intro:
    "Wateja hutoa alama kwa ziara yao kupitia kiungo cha miadi. Maoni yaliyochapishwa huonekana kwenye ukurasa wako wa miadi.",
  voirPage: "Tazama kwenye ukurasa wangu ↗",
  aucun:
    "Bado hakuna maoni. Baada ya ziara, weka alama «Mteja alikuja» kwenye ratiba kisha gusa «Omba maoni kwenye WhatsApp».",
  nombre: { un: "Maoni {n}", autre: "Maoni {n}" },
  repartition: "Mgawanyo wa alama",
  surCinq: "{note} kati ya 5",
  sansCommentaire: "Hakuna maelezo.",
  masque: "Maoni yamefichwa kwenye ukurasa wako.",
  visible: "Maoni yanaonekana tena.",
  masquer: "Ficha kwenye ukurasa wangu",
  afficher: "Onyesha kwenye ukurasa wangu",
  erreurs: {
    introuvable: "Maoni hayapatikani.",
    modification: "Maoni haya hayakuweza kubadilishwa.",
    lienHttps: "Kiungo lazima kianze na https://",
    reglages: "Mipangilio si sahihi.",
    enregistrement: "Mipangilio hii haikuweza kuhifadhiwa. Tafadhali jaribu tena.",
  },
};

export const stats: DictionnairePartiel<typeof fr.stats> = {
  titre: "Takwimu",
  sousTitre: "Miadi ya {periode} zilizopita (saa za biashara yako).",
  periode: "Kipindi",
  periodes: "Siku 30|Miezi 3|Miezi 12",
  aucun: "Bado hakuna miadi katika kipindi hiki. Takwimu zitaonekana baada ya ziara za kwanza.",
  chiffre: "Mapato (ziara zilizokamilika)",
  panier: "Wastani wa matumizi: {montant}",
  rdv: "Miadi",
  venus: "{venus} walikuja · {aVenir} zijazo",
  tauxAbsence: "Kiwango cha wasiofika",
  absences: {
    un: "{n} hakufika · {annulations} zilizoghairiwa",
    autre: "{n} hawakufika · {annulations} zilizoghairiwa",
  },
  enLigne: "Miadi ya mtandaoni",
  duTotal: "ya miadi yote",
  clients: "Wateja",
  clientsDetail: "{nouveaux} wapya · {fideles} walirudi mara 2 au zaidi",
  conseil:
    "💡 Zaidi ya 15% hawakufika: hakikisha vikumbusho vya WhatsApp vimewashwa (kifurushi cha Pro) na weka alama «Mteja hakufika» kwenye ratiba ili kuwafuatilia wateja hao.",
  evolution: "Mwenendo",
  prestations: "Huduma zinazoombwa zaidi",
  jours: "Siku zenye shughuli nyingi",
  heures: "Saa zinazoombwa zaidi",
  heure: "saa {h}",
};

export const partager: DictionnairePartiel<typeof fr.partager> = {
  titre: "Shiriki ukurasa wangu",
  intro:
    "Chapisha bango kwa ajili ya dirisha au kaunta yako: wateja wako wanaskani msimbo wa QR na kuweka miadi kwa sekunde 30.",
  apercu: "Mfano wa bango la kuchapisha",
  accroche: "Weka miadi yako mtandaoni",
  sousTitre: "Saa 24 · bila akaunti · uthibitisho na ukumbusho kwenye WhatsApp",
  etapes: "Fungua kamera|Elekeza kwenye msimbo wa QR|Chagua muda wako",
  propulse: "Inaendeshwa na TonApp",
  scannez: "Niskani",
  imprimer: "Chapisha bango",
  whatsapp: "Shiriki kwenye WhatsApp",
  message: "Habari! Sasa unaweza kuweka miadi kwa {nom} moja kwa moja mtandaoni, saa 24: {url}",
  telecharger: "Pakua msimbo wa QR",
  copie: "Kiungo kimenakiliwa!",
  copier: "Nakili kiungo",
};
