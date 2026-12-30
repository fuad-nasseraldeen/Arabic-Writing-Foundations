import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { LocalizedHome } from "@/components/pages/LocalizedHome";
import { isAdmin } from "@/lib/auth";
import { isCmsEditMode } from "@/lib/cms-edit-mode";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}): Promise<Metadata> {
  const {locale}=await params;
  if(!isLocale(locale)) return {};
  return locale==="he"
    ? { title: { absolute: "קדם־כתיבה בערבית | מדריך מקצועי" }, description: "כלים למרפאות בעיסוק לקידום קדם־כתיבה וכתיבת אותיות בערבית בגילאי 4–7, בשש קבוצות תנועה ועם דפי עבודה להדפסה." }
    : { title: { absolute: "الكتابة التمهيدية بالعربية | دليل مهني" }, description: "أدوات للمعالجات المهنيات لتنمية الكتابة التمهيدية وكتابة الحروف العربية في أعمار 4–7، ضمن ست مجموعات حركة ومع أوراق عمل للطباعة." };
}
export default async function Page({params}:{params:Promise<{locale:string}>}) { const {locale}=await params; if(!isLocale(locale)) notFound(); const editing=await isCmsEditMode(); const admin=editing&&await isAdmin(); return <LocalizedHome locale={locale} isAdmin={admin}/>; }
