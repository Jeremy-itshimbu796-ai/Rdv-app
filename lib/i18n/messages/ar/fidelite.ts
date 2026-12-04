import type { DictionnairePartiel } from "../../traduire";
import type { fidelite as source } from "../fr/fidelite";

export const fidelite: DictionnairePartiel<typeof source> = {
  recompenseDefaut: "زيارة مجانية",
  erreurs: {
    enregistrement: "تعذّر حفظ إعدادات الولاء.",
    aucuneRecompense: "لا توجد مكافأة لهذا العميل.",
    miseAJour: "تعذّر حفظ التحديث. يُرجى المحاولة مرة أخرى.",
    recompenseLongue: "يجب ألا تتجاوز المكافأة 120 حرفًا.",
  },
  reglages: {
    titre: "الولاء والتذكير",
    sousTitre: "كافئ عملاءك الأوفياء وأعد من توقفوا عن المجيء.",
    carte: "بطاقة الولاء",
    carteAide: "كل موعد مكتمل يُحتسب زيارة. ستجد البطاقة في صفحة كل عميل.",
    activer: "تفعيل بطاقة الولاء",
    seuil: "مكافأة واحدة كل",
    seuilOption: "{n} زيارات",
    recompense: "المكافأة",
    recompenseExemple: "مثال: الحلاقة العاشرة مجانًا، خصم 50٪ على علاج…",
    relance: "تذكير العميل الغائب منذ",
    relanceOption: "{n} يومًا",
    relanceAide: "يظهر هؤلاء العملاء في العملاء ← عملاء للتذكير، مع رسالة واتساب جاهزة للإرسال.",
  },
  carte: {
    titre: "بطاقة الولاء",
    compte: "{n} / {total} زيارات",
    gagnees: { un: "{n} مكافأة للتقديم:", autre: "{n} مكافآت للتقديم:" },
    restantes: { un: "تبقّى {n} زيارة قبل: {recompense}", autre: "تبقّت {n} زيارات قبل: {recompense}" },
    offrir: "تم تقديم المكافأة",
    offerteOk: "تم تسجيل المكافأة كمقدَّمة.",
    aOffrir: "مكافأة ولاء للتقديم",
  },
  relance: {
    lien: "عملاء للتذكير",
    titre: "عملاء للتذكير",
    intro: {
      un: "عملاء زاروك من قبل، بلا موعد مقبل، ولم يعودوا منذ {n} يوم. أرسل لهم رسالة قصيرة لإعادتهم.",
      autre: "عملاء زاروك من قبل، بلا موعد مقبل، ولم يعودوا منذ {n} يومًا. أرسل لهم رسالة قصيرة لإعادتهم.",
    },
    reglages: "تغيير المدة",
    vide: "لا يوجد عملاء للتذكير حاليًا. أحسنت، عملاؤك يعودون!",
    message: "مرحبًا {prenom}، مرّ وقت طويل! يسعد فريق {commerce} أن يراك مجددًا. احجز بنقرة واحدة: {lien}",
    messageGagnee: "خبر سار: مكافأة الولاء الخاصة بك بانتظارك ({recompense}).",
    messageCarte: {
      un: "تبقّت {n} زيارة فقط قبل مكافأتك: {recompense}.",
      autre: "تبقّت {n} زيارات فقط قبل مكافأتك: {recompense}.",
    },
    relancer: "تذكير على واتساب",
    relancerEncore: "تذكير مرة أخرى",
    derniereVisite: "آخر زيارة: {date}",
    ilYa: { un: "منذ {n} يوم", autre: "منذ {n} يومًا" },
    relanceLe: "تم التذكير في {date}",
  },
};
