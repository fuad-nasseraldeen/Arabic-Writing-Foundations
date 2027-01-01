import type { Locale } from "@/i18n/config";
import { DownloadButton } from "@/components/worksheets/DownloadButton";

export function GuidanceDownloads({ locale, documentId }: {
  locale: Locale;
  documentId: "observation" | "workshop";
}) {
  const he = locale === "he";
  const form = documentId === "observation";
  const title = form ? (he ? "דף תצפית" : "ورقة الملاحظة")
    : (he ? "ניתוח פעילות של כתיבת אותיות בערבית" : "تحليل نشاط كتابة الحروف العربية");
  const formats = form ? ["docx", "pdf"] : ["pptx", "pdf"];
  return <>{formats.map(ext => {
    const label = ext === "pdf" ? "PDF" : form ? "Word" : "PowerPoint";
    return <DownloadButton key={ext} locale={locale} label={label} className=""
      title={`${title}.${ext}`} files={[{ title, url: `/guidance/${documentId}.${ext}` }]} />;
  })}</>;
}
