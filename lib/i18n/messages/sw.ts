import type { DictionnairePartiel } from "../traduire";
import type { Messages } from "./fr";
import { apercu, rendezVousClient, reservation, venir } from "./sw/public";
import { validation } from "./sw/validation";
import { auth } from "./sw/auth";
import { legal } from "./sw/legal";
import { fidelite } from "./sw/fidelite";
import { attente } from "./sw/attente";
import { cadre } from "./sw/cadre";
import { abonnement, parametres } from "./sw/parametres";
import { avisPro, partager, stats } from "./sw/pages";
import { equipe } from "./sw/equipe";
import { services } from "./sw/services";
import { clients, listeRdv } from "./sw/clients";
import { actions, agenda } from "./sw/agenda";
import { statuts, tableau } from "./sw/tableau";

/** Kiswahili (Kenya, Tanzania, Uganda, mashariki mwa DRC). Maneno yasiyotafsiriwa: Kifaransa. */
export const sw: DictionnairePartiel<Messages> = {
  validation,
  auth,
  cadre,
  attente,
  fidelite,
  legal,
  parametres,
  abonnement,
  avisPro,
  stats,
  partager,
  equipe,
  services,
  listeRdv,
  clients,
  agenda,
  actions,
  tableau,
  statuts,
  reservation,
  rendezVousClient,
  venir,
  apercu,
  commun: {
    langue: "Lugha",
    choisirLangue: "Chagua lugha",
    seConnecter: "Ingia",
    essaiGratuit: "Jaribio la bure",
    accueilTonApp: "TonApp, ukurasa wa mwanzo",
    contactWhatsapp: "Iandikie TonApp kwenye WhatsApp",
    contactInstagram: "TonApp kwenye Instagram",
    contactFacebook: "TonApp kwenye Facebook",
    chargement: "Inapakia…",
    titreSite: "TonApp — Weka miadi kwa mguso mmoja",
    descriptionSite: "Kuweka miadi mtandaoni pamoja na vikumbusho vya WhatsApp vya kiotomatiki",
  },
  erreurs: {
    oups: "Samahani",
    titre: "Hitilafu imetokea.",
    texte: "Si kosa lako. Jaribu tena baada ya muda mfupi; tatizo likiendelea, wasiliana na msaada wa TonApp.",
    reference: "Kumbukumbu: {code}",
    reessayer: "Jaribu tena",
    retourAccueil: "Rudi mwanzo",
    pageIndisponible: "Ukurasa huu hauwezi kuonyeshwa.",
    retourTableau: "Rudi kwenye dashibodi",
    introuvablePastille: "Ukurasa haupatikani",
    introuvableTitre: "Kiungo hiki hakipatikani tena.",
    introuvableTexte: "Hakikisha anwani au urudi kwenye ukurasa wa mwanzo.",
    retourTonApp: "Rudi TonApp",
    horsLigneTitrePage: "Nje ya mtandao — TonApp",
    horsLigne: "Nje ya mtandao",
    horsLigneTitre: "Hakuna muunganisho wa intaneti.",
    horsLigneTexte:
      "Miadi na mipangilio yako haihifadhiwi kwenye simu hii, ili kulinda data yako. Unganisha tena kwenye mtandao kisha upakie ukurasa upya.",
  },
  accueil: {
    navCompte: "Akaunti",
    hero: {
      pastille: "Vikumbusho vya WhatsApp vya kiotomatiki",
      titreAvant: "Miadi yako,",
      titreMot: "imethibitishwa.",
      titreApres: "Wateja wako hukumbushwa wenyewe.",
      intro:
        "TonApp inaipa biashara yako ukurasa rahisi wa kuweka miadi, na inamtumia kila mteja uthibitisho na ukumbusho kwenye WhatsApp. Wasiofika wachache, simu chache.",
      ctaEssai: "Anza jaribio langu la siku 14",
      ctaDecouvrir: "Jinsi inavyofanya kazi",
      garantieEssai: "Jaribio la bure la siku 14",
      garantieInstallation: "Wateja wako hawasakinishi chochote",
      garantieAfrique: "Imeundwa kwa ajili ya Afrika",
      descriptionTelephone: "Mfano: ukumbusho wa WhatsApp aliopokea mteja siku moja kabla ya miadi yake.",
      carteConfirme: "Imethibitishwa",
      carteDetail: "Kusuka · kesho saa 10:00",
    },
    etapes: {
      titreAvant: "Kila kitu kwa",
      titreMot: "hatua 3",
      etape: "Hatua {numero}",
      lienTitre: "Shiriki kiungo chako",
      lienTexte:
        "Ukurasa wako wa miadi uko kwenye kiungo kimoja: wasifu wa Instagram, hali ya WhatsApp, bango lenye msimbo wa QR.",
      reserveTitre: "Mteja anaweka miadi mwenyewe",
      reserveTexte: "Anachagua huduma na saa, kisha anaacha namba yake. Hakuna akaunti, hakuna simu.",
      rappelTitre: "TonApp inamkumbusha",
      rappelTexte: "Uthibitisho papo hapo, kisha ukumbusho wa WhatsApp kabla ya miadi. Wewe unaendelea na kazi.",
    },
    metiers: {
      pastille: "Kwa wanaojitegemea",
      titreDebut: "Timu ndogo,",
      titreSouligne: "mvuto mkubwa",
      titreFin: ".",
      recherche: "Kazi yangu…",
      convient: "TonApp inafaa kwa mfano: {liste}.",
      liste: "Saluni & kusuka|Kinyozi|Kucha|Urembo & masaji|Mpiga picha|Mkufunzi wa mazoezi",
      fonctionAgenda: "Ratiba ya siku na ya wiki, kwa kila mfanyakazi",
      fonctionFiches: "Kumbukumbu za wateja na historia ya ziara",
      fonctionVenir: "Sehemu ya «Jinsi ya kufika» yenye maelekezo na ramani",
      fonctionAvis: "Ombi la maoni baada ya miadi",
      descriptionTelephone: "Mfano: ratiba ya leo kwenye dashibodi ya TonApp.",
      reservationsNuit: "miadi iliyopokelewa usiku",
    },
    tarifs: {
      titreAvant: "Bei",
      titreMot: "rahisi",
      titreApres: "Bila mkataba. Lipa kwa Mobile Money au kadi.",
      plusChoisi: "Inayopendwa zaidi",
      parMois: "/ mwezi",
      soitParMois: "yaani {montant} kwa mwezi",
      essayer: "Jaribu bure kwa siku 14",
      essentielAccroche: "Kuanza na usimamizi rahisi.",
      essentielAvantages:
        "Ukurasa wa miadi mtandaoni bila kikomo|Huduma, saa za kazi na ratiba|Kumbukumbu za wateja|Ukumbusho wa mkono (unautuma kwa mguso mmoja)",
      proAccroche: "Usiwaze tena kuhusu vikumbusho.",
      proAvantages:
        "Kila kitu kilicho kwenye Essentiel|Vikumbusho vya WhatsApp vya kiotomatiki (saa 24 na saa 1 kabla)|Timu: ratiba moja kwa kila mfanyakazi|Takwimu na msaada wa kipaumbele",
    },
    final: {
      titreAvant: "Mlango wako uko wazi.",
      titreMot: "Tayari?",
      texte: "Unda ukurasa wako kwa dakika chache. Wateja wako wa kwanza wanaweza kuweka miadi leo.",
      cta: "Unda ukurasa wangu wa miadi",
    },
    contact: {
      titre: "Una swali?",
      texte: "Tuandikie kwenye WhatsApp au utupigie simu.",
      ville: "Lubumbashi, DR Kongo",
    },
    pied: {
      slogan: "TonApp — mapokezi yako, kwa ubora zaidi.",
      navigation: "Viungo vya chini ya ukurasa",
      tarifs: "Bei",
    },
  },
};
