import { DownloadButton } from "@/components/worksheets/DownloadButton";
import { OriginalPreview } from "@/components/worksheets/OriginalPreview";
import type { Locale } from "@/i18n/config";
import { ProtectedWorksheetButton } from "@/components/worksheets/ProtectedWorksheet";
import styles from "./LetterGroupsPage.module.css";

export function LetterReadingPage({ locale, title, image, id }: {
  locale: Locale;
  title: string;
  image?: string;
  id: string;
}) {
  return (
    <figure className={image ? styles.readerPage : styles.readerLinkPage}>
      <ProtectedWorksheetButton
        locale={locale}
        title={title}
        id={id}
        className={`nav-action-control ${styles.readerOpen}`}
      >
        {image && (
          <OriginalPreview key={id} id={id} locale={locale} fallback={image} />
        )}
        <span>{title}</span>
      </ProtectedWorksheetButton>
      <figcaption className={styles.downloadRow}>
        <DownloadButton locale={locale} title={title} files={[{ id, title }]} className="card-link" />
      </figcaption>
    </figure>
  );
}
