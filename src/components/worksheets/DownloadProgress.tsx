"use client";

import { Check, CircleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import styles from "./DownloadProgress.module.css";

type PartialArchive = { included: number; missing: string[] };
export type Progress =
  | ({ stage: "partial" } & PartialArchive)
  | { stage: "fetch" | "pdf" | "zip"; count: number; total: number }
  | { stage: "start" | "finish" | "ready" | "error" };
type Job = { id: number; title: string; progress: Progress; controller: AbortController };
type Start = (title: string, run: (signal: AbortSignal, report: (progress: Progress) => void) => Promise<PartialArchive | void>) => Promise<void>;
const Downloads = createContext<Start | null>(null);

export function useDownload() {
  const start = useContext(Downloads);
  if (!start) throw new Error("Missing DownloadProvider");
  return start;
}

function Status({ job, locale, dismiss }: { job: Job; locale: Locale; dismiss: () => void }) {
  const { progress: p } = job;
  const he = locale === "he";
  const labels = he ? {
    start: "מכינים את ההורדה…", fetch: "אוספים קבצים", pdf: "מסדרים את המסמכים ב־PDF",
    zip: "אורזים את הקבצים ב־ZIP", finish: "מכינים את הקובץ לשמירה…",
    ready: "הקובץ הועבר לדפדפן לשמירה", error: "ההורדה נכשלה. נסו שוב.",
  } : {
    start: "جارٍ تجهيز التنزيل…", fetch: "نجمع الملفات", pdf: "نرتّب المستندات في ملف PDF",
    zip: "نجهّز أرشيف ZIP", finish: "نجهّز الملف للحفظ…",
    ready: "أُرسل الملف إلى المتصفح للحفظ", error: "تعذّر التنزيل. حاولوا مجددًا.",
  };
  const ended = p.stage === "ready" || p.stage === "error" || p.stage === "partial";
  const measured = "total" in p && p.total > 1 ? p : null;
  // Each document is collected once and processed once. Keep the bar moving
  // forward when the per-stage counter starts over.
  const completed = measured && measured.count + (measured.stage === "fetch" ? 0 : measured.total);
  const action = ended ? (he ? "סגירה" : "إغلاق") : (he ? "ביטול" : "إلغاء");
  return <section className={styles.notice} data-stage={p.stage}>
    <div className={styles.art} aria-hidden="true">
      {ended ? (p.stage === "ready" ? <Check /> : <CircleAlert />) :
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M5 31H43" strokeWidth="1" opacity=".25" />
          <path className={styles.ink} d="M38 15Q45 31 23 31Q3 31 10 19" />
          <circle className={styles.dot} cx="24" cy="37" r="2.2" fill="currentColor" stroke="none" />
        </svg>}
    </div>
    <div className={styles.body}>
      <strong title={job.title}>{job.title}</strong>
      <div className={styles.caption}>
        <span role={p.stage === "error" || p.stage === "partial" ? "alert" : "status"}>
          {p.stage === "partial" ? (he
            ? `ב־ZIP נכללו ${p.included} מתוך ${p.included + p.missing.length} קבצים. לא נכללו: ${p.missing.join(", ")}`
            : `يتضمن ملف ZIP ‏${p.included} من أصل ${p.included + p.missing.length} ملفات. تعذّر إدراج: ${p.missing.join("، ")}`)
            : labels[p.stage]}
        </span>
        {measured && <bdi dir="ltr">{measured.count} / {measured.total}</bdi>}
      </div>
      {!ended && <div className={styles.track} role="progressbar" aria-label={labels[p.stage]}
        aria-valuenow={completed ?? undefined} aria-valuemax={measured ? 2 * measured.total : undefined}
        aria-valuetext={measured ? `${measured.count} / ${measured.total}` : undefined}>
        <div className={measured ? styles.fill : styles.wait}
          style={measured && completed !== null ? { width: `${50 * completed / measured.total}%` } : undefined} />
      </div>}
    </div>
    <button type="button" onClick={dismiss} aria-label={action + " · " + job.title} title={action}>
      {ended ? <X size={18} /> : action}
    </button>
  </section>;
}

export function DownloadProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const next = useRef(0);
  function remove(id: number) {
    setJobs((list) => list.filter((job) => job.id !== id));
  }
  const start = useCallback<Start>(async (title, run) => {
    const id = ++next.current;
    const controller = new AbortController();
    setJobs((list) => [...list, { id, title, controller, progress: { stage: "start" } }]);
    const report = (progress: Progress) => {
      if (!controller.signal.aborted) setJobs((list) => list.map((job) => job.id === id ? { ...job, progress } : job));
    };
    try {
      const partial = await run(controller.signal, report);
      if (partial) {
        report({ stage: "partial", ...partial });
        return;
      }
      report({ stage: "ready" });
      setTimeout(() => remove(id), 3500);
    } catch {
      if (controller.signal.aborted) return;
      report({ stage: "error" });
      controller.abort();
    }
  }, []);
  return <Downloads.Provider value={start}>
    {children}
    <aside className={styles.shelf} aria-label={locale === "he" ? "הורדות" : "التنزيلات"}>
      {jobs.map((job) => <Status key={job.id} job={job} locale={locale}
        dismiss={() => { job.controller.abort(); remove(job.id); }} />)}
    </aside>
  </Downloads.Provider>;
}
