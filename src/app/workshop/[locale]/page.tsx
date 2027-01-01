import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { WorkshopViewer } from "./WorkshopViewer";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).locale === "he"
    ? "ניתוח פעילות של כתיבת אותיות בערבית | מצגת הסדנה"
    : "تحليل نشاط كتابة الحروف العربية | عرض الورشة" };
}

export default async function Workshop({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <WorkshopViewer locale={locale} />;
}
