import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Download, Play, Printer } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { ObservationButton } from "@/components/pages/ObservationButton";
import styles from "./tools.module.css";

export default async function Tools({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const he = locale === "he";
  const workshop = `/workshop/${locale}`;
  const view = he ? "צפייה במצגת" : "عرض الشرائح";
  return <>
    <h1>{he ? "כלים להדרכה" : "أدوات للإرشاد"}</h1>
    <article className={styles.feature}>
      <div>
        <span>{he ? "סדנה יישומית בריפוי בעיסוק · 51 שקופיות" : "ورشة تطبيقية في العلاج الوظيفي · ٥١ شريحة بالعبرية"}</span>
        <h2><Link href={workshop}>{he ? "ניתוח פעילות של כתיבת אותיות בערבית" : "تحليل نشاط كتابة الحروف العربية"}</Link></h2>
        <p>{he ? "איך מזהים מה מקשה על ילדים בגילאי 4–7 לכתוב אותיות בערבית, ואיך בוחרים תרגול שמתאים להם?" : "كيف نحدّد ما يصعّب كتابة الحروف العربية على الأطفال من سنّ ٤ إلى ٧ سنوات، وكيف نختار التدريب المناسب لهم؟"}</p>
        <div className={styles.controls}>
          <Link href={workshop}><Play size={17} aria-hidden />{view}</Link>
          <a href="/guidance/workshop.pptx" download><Download size={16} aria-hidden />PowerPoint</a>
          <a href="/guidance/workshop.pdf" download><Download size={16} aria-hidden />PDF</a>
          <Link href={`${workshop}?print=1`}><Printer size={16} aria-hidden />{he ? "הדפסה" : "طباعة"}</Link>
        </div>
      </div>
      <Link href={workshop} aria-label={view}>
        <Image src="/guidance/workshop/1.webp" width={1600} height={900} alt="" unoptimized loading="eager" fetchPriority="high" />
      </Link>
    </article>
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
    </div>
  </>;
}
