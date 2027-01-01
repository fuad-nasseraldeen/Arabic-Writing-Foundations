import type { ReactNode } from "react";
import { DownloadButton } from "@/components/worksheets/DownloadButton";
import { Printer } from "lucide-react";
import { ProtectedWorksheetButton } from "@/components/worksheets/ProtectedWorksheet";
import type { Locale } from "@/i18n/config";
import { LetterReadingPage } from "./LetterReadingPage";
import { groupMaterials, letterGroups, type GroupMaterial } from "./group-materials";
import { rainStages } from "./rain-materials";
import styles from "./LetterGroupsPage.module.css";

type GroupId = keyof typeof groupMaterials;

function MaterialPage({ item, group, locale, title = item[locale] }: {
  item: GroupMaterial;
  group: GroupId;
  locale: Locale;
  title?: string;
}) {
  const worksheet = item.kind === "worksheet";
  return (
    <LetterReadingPage locale={locale}
      id={`${worksheet ? "" : "reading-"}${group}-${item.id}`}
      title={locale === "he" || worksheet ? title : `${title} · عرض بالعبرية`}
      image={locale === "he" ? `/letter-groups/${group}/${item.id}-preview.webp` : undefined} />
  );
}

export function GroupReadingSequence({ group, locale, main, story }: {
  group: GroupId;
  locale: Locale;
  main: ReactNode;
  story: ReactNode;
}) {
  const he = locale === "he";
  const materials = groupMaterials[group];
  const intro = materials.filter(({ id }) => id.startsWith("introduction-"));
  const label = he ? "הדפסת כל הקבוצה" : "طباعة المجموعة كاملة";
  const groupName = letterGroups.find(({ id }) => id === group)?.[locale];

  return (
    <>
      <nav className={styles.readerActions} aria-label={he ? "ניווט בקבוצה" : "التنقل في المجموعة"}>
        <a href={`#${group}-intro`}>{he ? "דפי היכרות" : "صفحات التعريف"}</a>
        <a href={`#${group}-main`}>{he ? "דף ראשי" : "الصفحة الرئيسية"}</a>
        <a href={`#${group}-stories`}>{he ? "סיפורי הדמיה" : "قصص تخيّلية"}</a>
        {rainStages.map((_, index) => (
          <a key={index} href={`#${group}-stage-${index + 1}`}>{he ? "שלב" : "المرحلة"} {index + 1}</a>
        ))}
      </nav>
      <div className={styles.readerActions}>
        <ProtectedWorksheetButton id={`print-group-${group}`} title={`${label} · ${groupName}`}
          locale={locale} className="button" autoPrint>
          <Printer size={18} aria-hidden="true" />
          {label}
        </ProtectedWorksheetButton>
        <DownloadButton locale={locale} title={groupName || group} files={[{ id: `print-group-${group}`, title: groupName || group }]}
          label={he ? "הורדת כל הקבוצה (PDF)" : "تنزيل المجموعة كاملة (PDF)"} />
      </div>
      <section id={`${group}-intro`} className={styles.readerSection}>
        <h3>{he ? "דפי היכרות" : "صفحات التعريف"}</h3>
        {intro.map((item) => <MaterialPage key={item.id} item={item} group={group} locale={locale} />)}
      </section>
      <section id={`${group}-main`} className={styles.readerSection}>
        <h3>{he ? "דף ראשי" : "الصفحة الرئيسية"}</h3>
        {main}
      </section>
      <section id={`${group}-stories`} className={styles.readerSection}>
        <h3>{he ? "סיפורי הדמיה" : "قصص تخيّلية"}</h3>
        {story}
      </section>
      {rainStages.map((title, index) => {
        const stage = index + 1;
        const items = materials.filter((item) => item.stage === stage);
        return (
          <section key={stage} id={`${group}-stage-${stage}`} className={styles.readerSection}>
            <h3>{he ? "שלב" : "المرحلة"} {stage} · {title[locale]}</h3>
            {items.filter((item) => item.kind === "guide").map((item) =>
              <MaterialPage key={item.id} item={item} group={group} locale={locale}
                title={he ? `הנחיות · ${item.he}` : `إرشادات · ${item.ar}`} />)}
            {items.filter((item) => item.kind === "ideas").map((item) =>
              <MaterialPage key={item.id} item={item} group={group} locale={locale}
                title={he ? "רעיונות לפעילויות הכנה" : "أفكار لأنشطة تمهيدية"} />)}
            <div className={styles.readerSectionHeader}>
              <h4>{he ? "דפי עבודה" : "أوراق عمل"}</h4>
            </div>
            {items.filter((item) => item.kind === "worksheet").map((item) =>
              <MaterialPage key={item.id} item={item} group={group} locale={locale} />)}
          </section>
        );
      })}
    </>
  );
}
