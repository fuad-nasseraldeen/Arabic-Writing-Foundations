import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { t } from "@/i18n/dictionaries";
import { LocalizedContentPage } from "@/components/pages/LocalizedContentPage";
import { LocalizedWorksheetPage } from "@/components/pages/LocalizedWorksheetPage";
import { WeeklyTipPage } from "@/components/pages/WeeklyTipPage";
import { LetterGroupsPage } from "@/components/pages/LetterGroupsPage";
import { isAdmin } from "@/lib/auth";
import { isCmsEditMode } from "@/lib/cms-edit-mode";
import { AUTH_GATE_ENABLED } from "@/lib/feature-flags";
const entries = {
  worksheets: {
    he: ["קווים קדם־כתיבתיים", "תרגול נקודות", "עקיבה אחר אות", "העתקה מדורגת"],
    ar: ["خطوط تمهيدية للكتابة", "تمارين النقاط", "تتبع الحرف", "نسخ متدرج"],
  },
  resources: {
    he: ["כלים להדרכה", "חומרים לצוותים", "מקורות מקצועיים"],
    ar: ["أدوات للإرشاد", "مواد للفرق", "مصادر مهنية"],
  },
  "weekly-tip": { he: ["טיפ מקצועי שבועי"], ar: ["نصيحة مهنية أسبوعية"] },
  project: {
    he: ["מטרת המיזם", "המסגרת האקדמית", "המשך הדרך"],
    ar: ["هدف المشروع", "الإطار الأكاديمي", "الخطوات القادمة"],
  },
  about: {
    he: ["היכרות מקצועית", "הגישה המקצועית"],
    ar: ["تعارف مهني", "المنهج المهني"],
  },
  skills: {
    he: ["מיומנויות מוטוריות", "תכנון תנועה", "מוכנות לכתיבה"],
    ar: ["مهارات حركية", "تخطيط الحركة", "الاستعداد للكتابة"],
  },
  strategies: {
    he: ["התאמת פעילות", "תרגול מדורג", "תצפית ומשוב"],
    ar: ["ملاءمة النشاط", "تدريب متدرج", "ملاحظة وتغذية راجعة"],
  },
} as const;
const sectionMeta: Record<string, { he: [string, string]; ar: [string, string] }> = {
  letters: {
    he: ["אותיות בקבוצות תנועה", "שש קבוצות תנועה ללימוד כתיבת אותיות בערבית: גשם, גלגל, מרקיה, מגלשה, פרפר וביצה — רצף, קשיים שכיחים ודפי תרגול."],
    ar: ["الحروف ضمن مجموعات حركة", "ست مجموعات حركة لتعلّم كتابة الحروف العربية: المطر، العجلة، صحن الشوربة، الزحليقة، الفراشة والبيضة — تسلسل وصعوبات شائعة وأوراق تدريب."],
  },
  worksheets: {
    he: ["דפי עבודה להדפסה", AUTH_GATE_ENABLED
      ? "ספריית דפי תרגול לקדם־כתיבה בערבית לפי קבוצת אותיות ושלב. הצפייה וההדפסה לאחר התחברות."
      : "ספריית דפי תרגול לקדם־כתיבה בערבית לפי קבוצת אותיות ושלב — פתוחה לצפייה, הורדה והדפסה."],
    ar: ["أوراق عمل للطباعة", AUTH_GATE_ENABLED
      ? "مكتبة أوراق تدريب للكتابة التمهيدية بالعربية حسب مجموعة الحروف والمرحلة. العرض والطباعة بعد تسجيل الدخول."
      : "مكتبة أوراق تدريب للكتابة التمهيدية بالعربية حسب مجموعة الحروف والمرحلة — مفتوحة للعرض والتنزيل والطباعة."],
  },
  resources: {
    he: ["חומרי העשרה", "מקורות מקצועיים, כלים להדרכה וחומרים לצוותים בתחום קדם־הכתיבה בערבית."],
    ar: ["مواد إثرائية", "مصادر مهنية وأدوات إرشاد ومواد للفرق في مجال الكتابة التمهيدية بالعربية."],
  },
  "weekly-tip": {
    he: ["טיפ השבוע", "טיפ מקצועי קצר למרפאות בעיסוק: למה זה עובד ומה לנסות השבוע בקליניקה או בכיתה."],
    ar: ["نصيحة الأسبوع", "نصيحة مهنية قصيرة للمعالجات المهنيات: لماذا تنجح وماذا تجرّبن هذا الأسبوع في العيادة أو الصف."],
  },
  project: {
    he: ["על הפרויקט", "פרויקט גמר לתואר שני בריפוי בעיסוק באוניברסיטת תל־אביב: קידום קדם־כתיבה וכתיבת אותיות בערבית בגילאי 4–7."],
    ar: ["عن المشروع", "مشروع تخرج للماجستير في العلاج الوظيفي في جامعة تل أبيب: تنمية الكتابة التمهيدية وكتابة الحروف العربية في أعمار 4–7."],
  },
  about: {
    he: ["אודותיי", "היכרות מקצועית עם מחבר המדריך והגישה שמאחורי קבוצות התנועה."],
    ar: ["من أنا", "تعرّف مهني على مؤلف الدليل والمنهج الكامن خلف مجموعات الحركة."],
  },
  skills: {
    he: ["מיומנויות קדם־כתיבה", "מיומנויות מוטוריות, תכנון תנועה ומוכנות לכתיבה בערבית בגיל הרך."],
    ar: ["مهارات الكتابة التمهيدية", "مهارات حركية وتخطيط حركة واستعداد للكتابة بالعربية في الطفولة المبكرة."],
  },
  strategies: {
    he: ["אסטרטגיות התערבות", "התאמת פעילות, תרגול מדורג, תצפית ומשוב בקידום כתיבה בערבית."],
    ar: ["استراتيجيات التدخل", "ملاءمة النشاط والتدريب المتدرج والملاحظة والتغذية الراجعة في تنمية الكتابة بالعربية."],
  },
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}): Promise<Metadata> {
  const { locale, section } = await params;
  if (!isLocale(locale)) return {};
  const meta = sectionMeta[section]?.[locale];
  if (!meta) return {};
  return { title: meta[0], description: meta[1] };
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; section: string }>;
  searchParams: Promise<{ group?: string | string[]; view?: string | string[] }>;
}) {
  const { locale, section } = await params;
  if (!isLocale(locale) || (section !== "letters" && !Object.hasOwn(entries, section))) notFound();
  const editing = await isCmsEditMode();
  const admin = editing && await isAdmin();
  if (section === "letters") {
    const { group, view } = await searchParams;
    return <LetterGroupsPage locale={locale} groupId={group} view={view} isAdmin={admin} />;
  }
  if (section === "worksheets")
    return <LocalizedWorksheetPage locale={locale} isAdmin={admin} />;
  if (section === "weekly-tip") return <WeeklyTipPage locale={locale} />;
  const d = t(locale);
  const key = section as keyof typeof d.nav;
  const title = d.nav[key] || (locale === "he" ? "מיומנויות" : "المهارات");
  return (
    <LocalizedContentPage
      locale={locale}
      title={title}
      eyebrow={locale === "he" ? "המדריך המקצועי" : "الدليل المهني"}
      items={[...entries[section as keyof typeof entries][locale]]}
      pageKey={section}
      isAdmin={admin}
    />
  );
}
