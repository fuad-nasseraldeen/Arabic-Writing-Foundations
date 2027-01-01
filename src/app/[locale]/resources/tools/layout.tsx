import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import styles from "./tools.module.css";

export default async function Layout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const he = locale === "he";
  return <section className={styles.panel}>
    <nav className={styles.crumbs} aria-label={he ? "מיקום באתר" : "مسار الصفحة"}>
      <Link href={`/${locale}`}>{he ? "דף הבית" : "الصفحة الرئيسية"}</Link>
      <Link href={`/${locale}/resources`}>{he ? "חומרי העשרה" : "مواد إثرائية"}</Link>
      <Link href={`/${locale}/resources/tools`}>{he ? "כלים להדרכה" : "أدوات للإرشاد"}</Link>
    </nav>
    {children}
  </section>;
}
