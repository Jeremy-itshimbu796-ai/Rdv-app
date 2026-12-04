import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/tableau";

export const tableau: DictionnairePartiel<typeof fr.tableau> = {
  bonjour: "مرحبًا، {nom}",
  aucunAujourdhui: "لا مواعيد اليوم.",
  rdvAujourdhui: { un: "{n} موعد اليوم", autre: "{n} مواعيد اليوم" },
  dontAVenir: "، منها {n} قادمة",
  ouvrirAgenda: "فتح الجدول",
  plusRdv: "+ موعد",
  statAujourdhui: "اليوم",
  statSemaine: "هذا الأسبوع",
  statNouveaux: "عملاء جدد (30 يومًا)",
  statAbsences: "غيابات (30 يومًا)",
  titreAujourdhui: "اليوم",
  journeeLibre: "يوم فارغ حتى الآن.",
  ajouterRdv: "أضف موعدًا",
  sansPrestation: "بدون خدمة محددة",
  enLigne: " · عبر الإنترنت",
  etapes: {
    prestations: "أضف خدماتك",
    prestationsDetail: "الاسم والمدة والسعر.",
    horaires: "اضبط أوقات العمل",
    horairesDetail: "المواعيد المعروضة تعتمد عليها.",
    logo: "أضف شعارك",
    logoDetail: "صفحتك تبعث على الثقة.",
    rdv: "سجّل موعدًا في الجدول",
    rdvDetail: "حتى المواعيد المحجوزة بالهاتف.",
    enLigne: "استقبل أول حجز عبر الإنترنت",
    enLigneDetail: "شارك رابطك على واتساب.",
  },
  demarrage: {
    titre: "ابدأ بشكل صحيح مع TonApp",
    progres: { un: "اكتملت {n} خطوة من {total}", autre: "اكتملت {n} خطوات من {total}" },
    masquer: "إخفاء",
    progression: "تقدّم الإعداد",
    termine: "مكتمل",
    faire: "ابدأ ←",
  },
};

export const statuts: DictionnairePartiel<typeof fr.statuts> = {
  rdv: { confirme: "مؤكَّد", annule: "ملغى", termine: "مكتمل", no_show: "غائب" },
  paiement: {
    pending: "قيد الانتظار",
    successful: "ناجح",
    failed: "فشل",
    cancelled: "ملغى",
    refunded: "مسترد",
  },
};
