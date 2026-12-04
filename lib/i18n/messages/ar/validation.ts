import type { DictionnairePartiel } from "../../traduire";
import type { validation as source } from "../fr/validation";

export const validation: DictionnairePartiel<typeof source> = {
  telephoneInternational: "استخدم رقم واتساب دوليًا مع رمز البلد (مثال: ‎+212…).",
  email: "البريد الإلكتروني غير صالح.",
  motDePasseCourt: "يجب أن تتكوّن كلمة المرور من 8 أحرف على الأقل.",
  motDePasseLong: "لا يمكن أن تتجاوز كلمة المرور 72 حرفًا.",
  motDePasseRequis: "أدخل كلمة المرور.",
  nomActiviteCourt: "يجب أن يتكوّن اسم النشاط من حرفين على الأقل.",
  pays: "البلد غير صالح.",
  nomRequis: "الاسم مطلوب.",
  nomServiceRequis: "اسم الخدمة مطلوب.",
  nomActiviteRequis: "اسم النشاط مطلوب.",
  fermetureApresOuverture: "يجب أن يكون وقت الإغلاق بعد وقت الفتح.",
  date: "التاريخ غير صالح.",
  heure: "الوقت غير صالح.",
  dureeMin: "أقل مدة: 5 دقائق.",
  dureeMax: "أطول مدة: 8 ساعات.",
  dureeMultiple: "يجب أن تكون المدة من مضاعفات 5 دقائق.",
  notes500: "الملاحظات: 500 حرف كحد أقصى.",
  nomClientRequis: "أدخل اسم العميل.",
  numero: "الرقم غير صالح.",
  motif120: "السبب: 120 حرفًا كحد أقصى.",
  finApresDebut: "يجب أن تكون النهاية بعد البداية.",
  nomCourt: "يجب أن يتكوّن الاسم من حرفين على الأقل.",
  notes2000: "الملاحظات: 2000 حرف كحد أقصى.",
};
