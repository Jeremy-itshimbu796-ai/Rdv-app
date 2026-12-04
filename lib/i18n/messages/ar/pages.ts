import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/pages";

export const avisPro: DictionnairePartiel<typeof fr.avisPro> = {
  titre: "تقييمات العملاء",
  intro: "يقيّم العملاء زيارتهم من رابط موعدهم. تظهر التقييمات المنشورة على صفحة الحجز الخاصة بك.",
  voirPage: "عرض على صفحتي ↖",
  aucun: "لا توجد تقييمات بعد. بعد الزيارة، علّم الموعد بـ«حضر العميل» في الجدول ثم المس «اطلب تقييمًا على واتساب».",
  nombre: { un: "{n} تقييم", autre: "{n} تقييمات" },
  repartition: "توزيع التقييمات",
  surCinq: "{note} من 5",
  sansCommentaire: "بدون تعليق.",
  masque: "تم إخفاء التقييم من صفحتك.",
  visible: "التقييم ظاهر من جديد.",
  masquer: "إخفاء من صفحتي",
  afficher: "إظهار على صفحتي",
  erreurs: {
    introuvable: "لم يُعثر على التقييم.",
    modification: "تعذّر تعديل هذا التقييم.",
    lienHttps: "يجب أن يبدأ الرابط بـ https://",
    reglages: "الإعدادات غير صالحة.",
    enregistrement: "تعذّر حفظ هذه الإعدادات. يُرجى المحاولة مرة أخرى.",
  },
};

export const stats: DictionnairePartiel<typeof fr.stats> = {
  titre: "الإحصاءات",
  sousTitre: "مواعيد آخر {periode} (بتوقيت نشاطك).",
  periode: "الفترة",
  periodes: "30 يومًا|3 أشهر|12 شهرًا",
  aucun: "لا توجد مواعيد في هذه الفترة بعد. ستظهر الإحصاءات مع أولى الزيارات.",
  chiffre: "رقم الأعمال (الزيارات المكتملة)",
  panier: "متوسط الإنفاق: {montant}",
  rdv: "المواعيد",
  venus: "{venus} حضروا · {aVenir} قادمة",
  tauxAbsence: "نسبة الغياب",
  absences: { un: "{n} غياب · {annulations} إلغاءات", autre: "{n} غيابات · {annulations} إلغاءات" },
  enLigne: "الحجوزات عبر الإنترنت",
  duTotal: "من إجمالي المواعيد",
  clients: "العملاء",
  clientsDetail: "{nouveaux} جدد · {fideles} عادوا مرتين أو أكثر",
  conseil:
    "💡 أكثر من 15% غياب: تأكّد من تفعيل تذكيرات واتساب (باقة Pro) وعلّم «لم يحضر العميل» في الجدول لمتابعة هؤلاء العملاء.",
  evolution: "التطوّر",
  prestations: "الخدمات الأكثر طلبًا",
  jours: "الأيام الأكثر ازدحامًا",
  heures: "الساعات الأكثر طلبًا",
  heure: "{h}:00",
};

export const partager: DictionnairePartiel<typeof fr.partager> = {
  titre: "مشاركة صفحتي",
  intro: "اطبع الملصق لواجهة محلك أو لمكتب الاستقبال: يمسح عملاؤك رمز QR ويحجزون في 30 ثانية.",
  apercu: "معاينة الملصق للطباعة",
  accroche: "احجز موعدك عبر الإنترنت",
  sousTitre: "على مدار الساعة · بدون حساب · تأكيد وتذكير على واتساب",
  etapes: "افتح الكاميرا|وجّهها نحو رمز QR|اختر موعدك",
  propulse: "بدعم من TonApp",
  scannez: "امسحني",
  imprimer: "اطبع الملصق",
  whatsapp: "شارك على واتساب",
  message: "مرحبًا! يمكنك الآن الحجز لدى {nom} مباشرة عبر الإنترنت، على مدار الساعة: {url}",
  telecharger: "تنزيل رمز QR",
  copie: "تم نسخ الرابط!",
  copier: "نسخ الرابط",
};
