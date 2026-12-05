import type { DictionnairePartiel } from "../../traduire";
import type { legal as source } from "../fr/legal";

export const legal: DictionnairePartiel<typeof source> = {
  miseAJour: "Ilisasishwa mwisho: 5 Desemba 2026",
  lienConfidentialite: "Faragha",
  lienConditions: "Masharti ya matumizi",
  contactTitre: "Wasiliana nasi",
  contactTexte: "Kwa swali lolote kuhusu kurasa hizi au data yako, au kuomba akaunti yako ifutwe, tuandikie:",
  confidentialite: {
    titre: "Sera ya faragha",
    intro:
      "TonApp ni huduma ya kuweka miadi mtandaoni kwa wafanyabiashara binafsi na biashara (vinyozi, saluni, makocha…). Ukurasa huu unaeleza data tunayoshughulikia, kwa nini, tunaishiriki na nani na jinsi ya kutumia haki zako.",
    s1: {
      titre: "Data tunayoshughulikia",
      texte:
        "Wataalamu waliojiandikisha: jina, barua pepe, namba ya WhatsApp, jina, anwani na mahali pa biashara, saa za kazi, huduma, timu, picha na nembo, nchi, saa za eneo na lugha. Ukiingia kwa Google, tunapokea kutoka Google jina lako, barua pepe na picha ya wasifu tu.|Wateja wa wataalamu: jina, namba ya WhatsApp, miadi, usajili kwenye orodha ya kusubiri, maoni, na maelezo au taarifa za uaminifu zilizoongezwa na mtaalamu.|Data za kiufundi: vidakuzi vinavyohitajika kwa kuingia na kuchagua lugha, kumbukumbu za kiufundi za usalama.",
    },
    s2: {
      titre: "Kwa nini tunaitumia",
      texte:
        "Ili huduma ifanye kazi: kuunda na kulinda akaunti yako, kuonyesha ukurasa wako wa miadi, kurekodi miadi, kutuma uthibitisho, vikumbusho na ujumbe wa WhatsApp, na kukujulisha.|Ili kusimamia usajili na malipo yake, kuzuia matumizi mabaya na udanganyifu, na kujibu maombi yako ya msaada.|Hatuuzi data yoyote na hatufanyi matangazo yanayolenga watu.",
    },
    s3: {
      titre: "Nani anaamua kuhusu data za wateja",
      texte:
        "Data za wateja wa biashara ni mali ya biashara hiyo: mtaalamu ndiye anaamua jinsi zinavyotumika (vikumbusho, ufuatiliaji, uaminifu). TonApp inazishughulikia kwa niaba yake tu, ili kutoa huduma.|Ikiwa wewe ni mteja wa biashara, unaweza kuiandikia au kutuandikia kwa ombi lolote kuhusu data yako.",
    },
    s4: {
      titre: "Watoa huduma wetu",
      texte:
        "Tunatumia watoa huduma wanaoaminika, ili TonApp ifanye kazi tu: Supabase (hifadhidata na kuingia), Vercel (kuhifadhi tovuti), Chariow (malipo ya usajili), Google (kuingia kwa Google na, mtaalamu akiiwasha, Google Calendar) na WhatsApp (ujumbe).|Watoa huduma hawa wanaweza kuhifadhi data nje ya nchi yako. Wanaruhusiwa kuitumia tu kutupatia huduma yao.",
    },
    s5: {
      titre: "Muda wa kuhifadhi",
      texte:
        "Tunahifadhi data wakati akaunti ya mtaalamu iko hai. Akaunti ikifutwa, data zake na za wateja wake zinafutwa, isipokuwa zile ambazo sheria inatulazimisha kuhifadhi (kwa mfano taarifa za malipo).",
    },
    s6: {
      titre: "Haki zako",
      texte:
        "Unaweza kuomba kuona, kusahihisha au kufuta data yako, au kupinga matumizi yake. Wataalamu wanaweza kusahihisha taarifa nyingi moja kwa moja kwenye dashibodi yao.|Kwa ombi lingine lolote, wasiliana nasi: tunajibu ndani ya muda unaofaa, baada ya kuthibitisha utambulisho wako.",
    },
    s7: {
      titre: "Vidakuzi",
      texte:
        "TonApp inatumia vidakuzi vinavyohitajika tu: kimoja kinakuweka umeingia na kingine kinakumbuka lugha yako. Hakuna vidakuzi vya matangazo wala vya ufuatiliaji wa kampuni nyingine.",
    },
    s8: {
      titre: "Usalama",
      texte:
        "Mawasiliano yamesimbwa (HTTPS), nenosiri halihifadhiwi kamwe kama maandishi wazi na kila mtaalamu anaweza kuona data za biashara yake tu.",
    },
    s9: {
      titre: "Mabadiliko",
      texte:
        "Tunaweza kusasisha sera hii. Tarehe iliyo juu ya ukurasa inaonyesha toleo la mwisho; kukiwa na mabadiliko makubwa, tunawajulisha wataalamu waliojiandikisha.",
    },
  },
  conditions: {
    titre: "Masharti ya matumizi",
    intro:
      "Masharti haya yanahusu matumizi ya TonApp, uwe mtaalamu aliyejiandikisha au mteja anayeweka miadi mtandaoni. Kwa kutumia TonApp, unayakubali.",
    s1: {
      titre: "Huduma",
      texte:
        "TonApp inawawezesha wataalamu kutoa uwekaji wa miadi mtandaoni kwa huduma zao, kusimamia ratiba na wateja wao, na kuwasiliana nao, hasa kwenye WhatsApp. Wateja wanaweza kuweka, kubadilisha au kughairi miadi bila kuunda akaunti.",
    },
    s2: {
      titre: "Akaunti yako",
      texte:
        "Ili kufungua nafasi ya kitaalamu, lazima uwe na uwezo wa kisheria wa kujifunga na kutoa taarifa sahihi. Unawajibika kwa kinachofanyika kwenye akaunti yako: weka nenosiri lako siri na utujulishe kuhusu kuingia kusikoruhusiwa.",
    },
    s3: {
      titre: "Majaribio na usajili",
      texte:
        "Kipindi cha majaribio bure kinatolewa wakati wa kujiandikisha. Baadaye, kuendelea kutumia kunahitaji usajili, unaolipwa mapema kupitia mtoa huduma wetu wa malipo Chariow, kwa bei zilizoonyeshwa kwenye tovuti.|Bila malipo kwa wakati, nafasi inasimamishwa: ukurasa wa miadi haupatikani tena, lakini data zako zinahifadhiwa na kila kitu kinarudi mara tu unapolipa. Kiasi kilicholipwa hakirudishwi, isipokuwa sheria ikidai hivyo.",
    },
    s4: {
      titre: "Matumizi mazuri",
      texte:
        "Unakubali kutumia TonApp kwa njia halali na ya uaminifu: bila maudhui ya kupotosha, haramu au ya kuudhi, bila ujumbe usioombwa (spam), bila kujaribu kudhuru huduma au kuingia kwenye data za watu wengine.|Ujumbe wa WhatsApp unaotumwa kutoka TonApp lazima uhusu miadi na uhusiano wako na wateja wako.",
    },
    s5: {
      titre: "Majukumu yako kwa wateja wako",
      texte:
        "Mtaalamu peke yake ndiye anawajibika kwa huduma zake, bei, saa za kazi na uhusiano na wateja wake. Anatumia data za wateja wake kwa kufuata sheria na sera yetu ya faragha.",
    },
    s6: {
      titre: "Maudhui yako",
      texte:
        "Maandishi, picha na nembo unazochapisha zinabaki kuwa zako. Unaturuhusu tu kuziwasilisha na kuzihifadhi ili ukurasa wako na huduma vifanye kazi.",
    },
    s7: {
      titre: "Upatikanaji",
      texte:
        "Tunajitahidi TonApp ifanye kazi bila kukatika, lakini kukatika kunaweza kutokea (matengenezo, hitilafu ya mtoa huduma, mtandao). Ujumbe wa WhatsApp pia unategemea huduma zilizo nje ya TonApp.",
    },
    s8: {
      titre: "Dhima",
      texte:
        "Kwa kiwango kinachoruhusiwa na sheria, TonApp haiwajibiki kwa hasara zisizo za moja kwa moja (mapato yaliyopotea, miadi iliyokosekana, migogoro kati ya mtaalamu na mteja wake). Dhima yetu yote ni kiasi kilicholipwa kwa usajili katika miezi mitatu iliyopita tu.",
    },
    s9: {
      titre: "Kusimamisha na kusitisha",
      texte:
        "Unaweza kuacha kutumia TonApp wakati wowote na kutuomba tufute akaunti yako. Tunaweza kusimamisha akaunti isiyofuata masharti haya, tukimjulisha mtaalamu kwanza isipokuwa kwa dharura.",
    },
    s10: {
      titre: "Mabadiliko",
      texte:
        "Tunaweza kubadilisha masharti haya. Tarehe iliyo juu ya ukurasa inaonyesha toleo la mwisho; kukiwa na mabadiliko makubwa, tunawajulisha wataalamu waliojiandikisha. Kuendelea kutumia TonApp kunamaanisha unakubali toleo jipya.",
    },
  },
};
