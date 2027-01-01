"use client";

import { DownloadButton } from "@/components/worksheets/DownloadButton";
import { OriginalPreview } from "@/components/worksheets/OriginalPreview";
import Image from "next/image";
import { BookOpen, BookUser, CakeSlice, Luggage, PawPrint, Printer, Puzzle, ShoppingBasket, Utensils } from "lucide-react";
import { PageIntro } from "@/components/layout/PageIntro";
import { PageHomeNavigation } from "@/components/navigation/PageHomeNavigation";
import { useWorksheetViewer } from "@/components/worksheets/ProtectedWorksheet";
import { dailyWritingActivities, dailyWritingTitle } from "@/data/daily-writing";
import type { Locale } from "@/i18n/config";
import styles from "./DailyWritingPage.module.css";

const icons = {
  "restaurant-menu": Utensils,
  "shopping-list": ShoppingBasket,
  "phone-book": BookUser,
  zoo: PawPrint,
  "birthday-invitation": CakeSlice,
  "travel-suitcase": Luggage,
  bookstore: BookOpen,
  "toy-store": Puzzle,
};

export function DailyWritingPage({ locale }: { locale: Locale }) {
  const he = locale === "he";
  const { open, viewer } = useWorksheetViewer(locale);
  return (
    <div className="page-shell container content-page">
      <PageHomeNavigation locale={locale} />
      <PageIntro title={dailyWritingTitle[locale]} eyebrow={he ? "תרגול כתיבה" : "تدريب على الكتابة"}
        description={he ? "שמונה פעילויות לתרגול כתיבה במצבים מוכרים מחיי היום־יום." : "ثمانية أنشطة لممارسة الكتابة في مواقف مألوفة من الحياة اليومية. أوراق الأنشطة بالعبرية."} />
      <DownloadButton locale={locale} title={dailyWritingTitle[locale]}
        files={[{ id: "print-group-daily-writing", title: dailyWritingTitle[locale] }]}
        label={he ? "הורדת כל הפעילויות (PDF)" : "تنزيل جميع الأنشطة (PDF)"} />
      <div className={styles.grid}>
        {dailyWritingActivities.map((activity) => {
          const title = activity[locale];
          const id = `daily-writing-${activity.id}`;
          const Icon = icons[activity.id];
          return (
            <article className={`cms-card ${styles.card}`} key={id} data-tone={activity.tone}>
              <button type="button" className={`nav-action-control ${styles.preview}`}
                aria-label={`${he ? "צפייה" : "عرض"} · ${title}`} onClick={() => open(id, title)}>
                {"localPdf" in activity
                  ? <Image src={`/daily-writing/${activity.id}.webp`} width={477} height={674} unoptimized alt="" />
                  : <OriginalPreview id={id} locale={locale} fallback={`/daily-writing/${activity.id}.webp`} />}
              </button>
              <div className={styles.details}>
                <div className={styles.heading}><span className={styles.icon}><Icon size={20} aria-hidden="true" /></span><h2>{title}</h2></div>
                <div className={styles.actions}>
                  <button type="button" className="outline-button" onClick={() => open(id, title)}>{he ? "צפייה" : "عرض"}</button>
                  <button type="button" className="button" onClick={() => open(id, title, true)}>
                    <Printer size={17} aria-hidden="true" />{he ? "הדפסה" : "طباعة"}
                  </button>
                  <DownloadButton locale={locale} title={title} files={[{ id, title }]} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {viewer}
    </div>
  );
}
