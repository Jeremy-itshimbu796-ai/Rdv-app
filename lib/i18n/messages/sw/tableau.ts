import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/tableau";

export const tableau: DictionnairePartiel<typeof fr.tableau> = {
  bonjour: "Habari, {nom}",
  aucunAujourdhui: "Hakuna miadi leo.",
  rdvAujourdhui: { un: "Miadi {n} leo", autre: "Miadi {n} leo" },
  dontAVenir: ", {n} bado inakuja",
  ouvrirAgenda: "Fungua ratiba",
  plusRdv: "+ Miadi",
  statAujourdhui: "Leo",
  statSemaine: "Wiki hii",
  statNouveaux: "Wateja wapya (siku 30)",
  statAbsences: "Wasiofika (siku 30)",
  titreAujourdhui: "Leo",
  journeeLibre: "Siku iko wazi kwa sasa.",
  ajouterRdv: "Ongeza miadi",
  sansPrestation: "Bila huduma maalum",
  enLigne: " · mtandaoni",
  etapes: {
    prestations: "Ongeza huduma zako",
    prestationsDetail: "Jina, muda na bei.",
    horaires: "Weka saa zako za kazi",
    horairesDetail: "Nafasi zinazotolewa zinategemea saa hizo.",
    logo: "Ongeza nembo yako",
    logoDetail: "Ukurasa wako unajenga imani.",
    rdv: "Andika miadi kwenye ratiba",
    rdvDetail: "Hata ile iliyowekwa kwa simu.",
    enLigne: "Pokea miadi ya kwanza ya mtandaoni",
    enLigneDetail: "Shiriki kiungo chako kwenye WhatsApp.",
  },
  demarrage: {
    titre: "Anza vizuri na TonApp",
    progres: { un: "Hatua {n} kati ya {total} imekamilika", autre: "Hatua {n} kati ya {total} zimekamilika" },
    masquer: "Ficha",
    progression: "Maendeleo ya mipangilio",
    termine: "Imekamilika",
    faire: "Fanya →",
  },
};

export const statuts: DictionnairePartiel<typeof fr.statuts> = {
  rdv: { confirme: "Imethibitishwa", annule: "Imeghairiwa", termine: "Imekamilika", no_show: "Hakufika" },
  paiement: {
    pending: "Inasubiri",
    successful: "Imefaulu",
    failed: "Imeshindikana",
    cancelled: "Imeghairiwa",
    refunded: "Imerejeshwa",
  },
};
