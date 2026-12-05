import type { DictionnairePartiel } from "../traduire";
import type { Messages } from "./fr";
import { apercu, rendezVousClient, reservation, venir } from "./ar/public";
import { validation } from "./ar/validation";
import { auth } from "./ar/auth";
import { legal } from "./ar/legal";
import { fidelite } from "./ar/fidelite";
import { attente } from "./ar/attente";
import { cadre } from "./ar/cadre";
import { abonnement, parametres } from "./ar/parametres";
import { avisPro, partager, stats } from "./ar/pages";
import { equipe } from "./ar/equipe";
import { services } from "./ar/services";
import { clients, listeRdv } from "./ar/clients";
import { actions, agenda } from "./ar/agenda";
import { statuts, tableau } from "./ar/tableau";

/**
 * العربية الفصحى (شمال أفريقيا، السودان، جيبوتي، جزر القمر…). تُعرض من اليمين إلى اليسار.
 * الأسهم مكتوبة باتجاه القراءة العربية (← للأمام). أي نص ناقص يُعرض بالفرنسية.
 */
export const ar: DictionnairePartiel<Messages> = {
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
    langue: "اللغة",
    choisirLangue: "اختر اللغة",
    seConnecter: "تسجيل الدخول",
    essaiGratuit: "تجربة مجانية",
    accueilTonApp: "TonApp، الصفحة الرئيسية",
    contactWhatsapp: "راسل TonApp على واتساب",
    contactInstagram: "TonApp على إنستغرام",
    contactFacebook: "TonApp على فيسبوك",
    chargement: "جارٍ التحميل…",
    titreSite: "TonApp — احجز بلمسة واحدة",
    descriptionSite: "حجز المواعيد عبر الإنترنت مع تذكيرات تلقائية على واتساب",
  },
  erreurs: {
    oups: "عذرًا",
    titre: "حدث خطأ.",
    texte: "ليس الخطأ منك. حاول مرة أخرى بعد قليل؛ وإذا استمرت المشكلة، تواصل مع دعم TonApp.",
    reference: "المرجع: {code}",
    reessayer: "أعد المحاولة",
    retourAccueil: "العودة إلى الصفحة الرئيسية",
    pageIndisponible: "تعذّر عرض هذه الصفحة.",
    retourTableau: "العودة إلى لوحة التحكم",
    introuvablePastille: "الصفحة غير موجودة",
    introuvableTitre: "هذا الرابط لم يعد متاحًا.",
    introuvableTexte: "تحقّق من العنوان أو عُد إلى الصفحة الرئيسية.",
    retourTonApp: "العودة إلى TonApp",
    horsLigneTitrePage: "غير متصل — TonApp",
    horsLigne: "غير متصل",
    horsLigneTitre: "لا يوجد اتصال بالإنترنت.",
    horsLigneTexte:
      "مواعيدك وإعداداتك لا تُحفظ على هذا الهاتف، حمايةً لبياناتك. أعد الاتصال بالشبكة ثم أعد تحميل الصفحة.",
  },
  accueil: {
    navCompte: "الحساب",
    hero: {
      pastille: "تذكيرات واتساب تلقائية",
      titreAvant: "مواعيدك",
      titreMot: "مؤكَّدة.",
      titreApres: "وعملاؤك يتلقّون التذكير تلقائيًا.",
      intro:
        "يمنح TonApp نشاطك صفحة حجز بسيطة، ويرسل إلى كل عميل التأكيد والتذكير على واتساب. غيابات أقل، ومكالمات أقل.",
      ctaEssai: "ابدأ تجربتي لمدة 14 يومًا",
      ctaDecouvrir: "كيف يعمل",
      garantieEssai: "تجربة مجانية لمدة 14 يومًا",
      garantieInstallation: "لا يحتاج عملاؤك إلى تثبيت أي شيء",
      garantieAfrique: "مصمَّم لأفريقيا",
      descriptionTelephone: "مثال: تذكير واتساب وصل إلى عميلة قبل يوم من موعدها.",
      carteConfirme: "مؤكَّد",
      carteDetail: "ضفائر · غدًا 10:00",
    },
    etapes: {
      titreAvant: "كل شيء في",
      titreMot: "3 خطوات",
      etape: "الخطوة {numero}",
      lienTitre: "شارك رابطك",
      lienTexte: "صفحة الحجز الخاصة بك في رابط واحد: نبذة إنستغرام، حالة واتساب، ملصق برمز QR.",
      reserveTitre: "العميل يحجز بنفسه",
      reserveTexte: "يختار الخدمة والوقت ويترك رقمه. بلا حساب، وبلا مكالمات.",
      rappelTitre: "TonApp يذكّره",
      rappelTexte: "تأكيد فوري، ثم تذكير على واتساب قبل الموعد. وأنت تتفرّغ لعملك.",
    },
    metiers: {
      pastille: "للعاملين لحسابهم الخاص",
      titreDebut: "فريق صغير،",
      titreSouligne: "وانطباع كبير",
      titreFin: ".",
      recherche: "مهنتي…",
      convient: "يناسب TonApp مثلًا: {liste}.",
      liste: "تصفيف الشعر والضفائر|حلاقة|العناية بالأظافر|تجميل وتدليك|تصوير|مدرّب رياضي",
      fonctionAgenda: "جدول اليوم والأسبوع، لكل موظف",
      fonctionFiches: "ملفات العملاء وسجل الزيارات",
      fonctionVenir: "قسم «كيف تصل» مع الاتجاهات والخريطة",
      fonctionAvis: "طلب تقييم بعد الموعد",
      descriptionTelephone: "مثال: جدول اليوم في لوحة تحكم TonApp.",
      reservationsNuit: "حجوزات وصلت خلال الليل",
    },
    tarifs: {
      titreAvant: "أسعار",
      titreMot: "بسيطة",
      titreApres: "بلا التزام. ادفع عبر Mobile Money أو بالبطاقة.",
      plusChoisi: "الأكثر اختيارًا",
      parMois: "/ شهريًا",
      soitParMois: "أي {montant} شهريًا",
      essayer: "جرّب مجانًا لمدة 14 يومًا",
      essentielAccroche: "للبدء بإدارة بسيطة.",
      essentielAvantages:
        "صفحة حجز عبر الإنترنت بلا حدود|الخدمات وأوقات العمل والجدول|ملفات العملاء|تذكير يدوي (ترسله بلمسة واحدة)",
      proAccroche: "حتى لا تفكّر في التذكيرات بعد الآن.",
      proAvantages:
        "كل ما في باقة Essentiel|تذكيرات واتساب تلقائية (قبل 24 ساعة وقبل ساعة)|الفريق: جدول لكل موظف|إحصاءات ودعم ذو أولوية",
    },
    final: {
      titreAvant: "بابك مفتوح.",
      titreMot: "مستعد؟",
      texte: "أنشئ صفحتك في دقائق. يمكن لأول عملائك الحجز اليوم.",
      cta: "أنشئ صفحة الحجز الخاصة بي",
    },
    contact: {
      titre: "لديك سؤال؟",
      texte: "راسلنا على واتساب أو اتصل بنا.",
      ville: "لوبومباشي، جمهورية الكونغو الديمقراطية",
    },
    pied: {
      slogan: "TonApp — استقبال أفضل لعملائك.",
      navigation: "روابط أسفل الصفحة",
      tarifs: "الأسعار",
    },
  },
};
