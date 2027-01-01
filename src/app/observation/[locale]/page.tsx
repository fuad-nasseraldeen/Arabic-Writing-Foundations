import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { PrintPagesButton } from "@/components/pages/PrintPagesButton";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).locale === "he" ? "דף תצפית | כתיבת אותיות בערבית" : "ورقة الملاحظة | كتابة الحروف العربية" };
}

export default async function Observation({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const he = locale === "he";
  return <main lang={locale} className={styles.document}>
    <header className={styles.toolbar}>
      <div>
        <Link href={`/${locale}`}>{he ? "דף הבית" : "الرئيسية"}</Link>
        <h1>{he ? "דף תצפית" : "ورقة الملاحظة"}</h1>
      </div>
      <div>
        <a href="/guidance/observation.docx" download>Word</a>
        <a href="/guidance/observation.pdf" download>PDF</a>
        <PrintPagesButton locale={locale} documentId="observation" />
      </div>
    </header>
    <div id="observation-pages">
      {Array.from({ length: 13 }, (_, index) => (
        <Image key={index} unoptimized width={1488} height={2105}
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          src={`/guidance/observation/${index + 1}.webp`}
          alt={he ? `דף תצפית, עמוד ${index + 1}` : `ورقة الملاحظة، صفحة ${index + 1}`} />
      ))}
    </div>
  </main>;
}
