import type { DictionnairePartiel } from "../../traduire";
import type { validation as source } from "../fr/validation";

export const validation: DictionnairePartiel<typeof source> = {
  telephoneInternational: "Tumia namba ya WhatsApp ya kimataifa, yenye msimbo wa nchi (mfano +254…).",
  email: "Barua pepe si sahihi.",
  motDePasseCourt: "Nenosiri lazima liwe na herufi 8 au zaidi.",
  motDePasseLong: "Nenosiri haliwezi kuzidi herufi 72.",
  motDePasseRequis: "Weka nenosiri lako.",
  nomActiviteCourt: "Jina la biashara lazima liwe na herufi 2 au zaidi.",
  pays: "Nchi si sahihi.",
  nomRequis: "Jina linahitajika.",
  nomServiceRequis: "Jina la huduma linahitajika.",
  nomActiviteRequis: "Jina la biashara linahitajika.",
  fermetureApresOuverture: "Saa ya kufunga lazima iwe baada ya saa ya kufungua.",
  date: "Tarehe si sahihi.",
  heure: "Saa si sahihi.",
  dureeMin: "Muda wa chini: dakika 5.",
  dureeMax: "Muda wa juu: saa 8.",
  dureeMultiple: "Muda lazima uwe mafungu ya dakika 5.",
  notes500: "Maelezo: herufi 500 zaidi.",
  nomClientRequis: "Weka jina la mteja.",
  numero: "Namba si sahihi.",
  motif120: "Sababu: herufi 120 zaidi.",
  finApresDebut: "Mwisho lazima uwe baada ya mwanzo.",
  nomCourt: "Jina lazima liwe na herufi 2 au zaidi.",
  notes2000: "Maelezo: herufi 2000 zaidi.",
};
