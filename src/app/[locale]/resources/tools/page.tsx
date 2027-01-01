import Link from "next/link";
import { notFound } from "next/navigation";
import { getPageCms } from "@/lib/cms";
import { normalizeSiteItemForRendering } from "@/components/cms/card-content";
import { isLocale } from "@/i18n/config";
import { ObservationButton } from "@/components/pages/ObservationButton";
import styles from "./tools.module.css";

export default async function Tools({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const he = locale === "he";
  const { items } = await getPageCms("resources", false);
  const tools = items.find((item) => !item.parent_id && item.title_he?.trim() === "כלים להדרכה");
  const workshop = tools && items.find((item) => item.parent_id === tools.id && /סדנ|מצגת|ورشة/.test(item.title_he || item.title_ar || ""));
  const slides = workshop && normalizeSiteItemForRendering(workshop).blocks.find((block) => block.type === "pdf" && block.media.url);
  return <>
    <h1>{he ? "כלים להדרכה" : "أدوات للإرشاد"}</h1>
    <div className={styles.cards}>
      <Link className={styles.card} href={`/${locale}/resources/tools/guide`}>
        <h2>{he ? "איך עובדים עם המדריך?" : "كيف نستخدم الدليل؟"}</h2>
        <p>{he ? "שישה צעדים, מהתצפית ועד ההתקדמות לשלב הבא." : "ست خطوات من الملاحظة حتى الانتقال إلى المرحلة التالية."}</p>
        <strong>{he ? "לקריאה" : "للقراءة"}</strong>
      </Link>
      <article className={styles.card}>
        <h2>{he ? "דף תצפית למרפאים בעיסוק" : "ورقة ملاحظة للمعالجين الوظيفيين"}</h2>
        <p>{he ? "כלי עזר לתצפית על הילד בזמן כתיבה, שמסייע להחליט מאיזה שלב להתחיל." : "أداة لملاحظة الطفل أثناء الكتابة تساعد في اختيار مرحلة البداية. الورقة بالعبرية."}</p>
        <div className={styles.actions}>
          <ObservationButton locale={locale} label={he ? "צפייה" : "عرض"} />
          <span aria-hidden="true">|</span>
          <ObservationButton locale={locale} print label={he ? "הדפסה" : "طباعة"} />
        </div>
      </article>
      <article className={styles.card}>
        <h2>{he ? "סדנה יישומית למרפאים בעיסוק" : "ورشة تطبيقية للمعالجين الوظيفيين"}</h2>
        <p>{he ? "מצגת בנושא קדם־כתיבה וכתיבת אותיות בערבית, לגילאי 4–7." : "عرض حول مهارات ما قبل الكتابة وكتابة الحروف العربية للأطفال من عمر ٤ إلى ٧ سنوات."}</p>
        {slides?.type === "pdf"
          ? <a href={slides.media.url} target="_blank" rel="noreferrer">{he ? "צפייה במצגת" : "عرض الشرائح"}</a>
          : <small>{he ? "המצגת עדיין לא זמינה" : "العرض غير متاح حاليًا"}</small>}
      </article>
    </div>
  </>;
}
