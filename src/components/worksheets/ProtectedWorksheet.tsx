"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { DocumentPreview } from "./DocumentPreview";
import { hapticTap } from "@/lib/haptics";
import { AUTH_GATE_ENABLED } from "@/lib/feature-flags";
import type { Progress } from "./DownloadProgress";
import { collectFiles } from "./collect-files";

type FileResult = { blob: Blob; pdf: boolean } | "login_required" | "unavailable";
type SignedFile = { url: string; pdf: boolean };

async function loadFile({ url, pdf }: SignedFile, signal?: AbortSignal) {
  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Document unavailable");
  const blob = await response.blob();
  return { blob: pdf ? new Blob([blob], { type: "application/pdf" }) : blob, pdf };
}

export async function requestWorksheet(id: string, locale: Locale, signal?: AbortSignal, report?: (p: Progress) => void): Promise<FileResult> {
  try {
    const access = await fetch(`/api/worksheets/${encodeURIComponent(id)}?locale=${locale}`, { cache: "no-store", signal });
    if (access.status === 401) return AUTH_GATE_ENABLED ? "login_required" : "unavailable";
    if (!access.ok) return "unavailable";
    const type = access.headers.get("Content-Type");
    if (type?.startsWith("image/") || type === "application/pdf") {
      return { blob: await access.blob(), pdf: type === "application/pdf" };
    }
    // Keep the bytes in this viewer so print works after the signed URL expires.
    // The same-origin blob also lets us print through the browser's PDF frame.
    const file = await access.json() as SignedFile | { documents: SignedFile[] };
    if ("documents" in file) {
      const total = file.documents.length;
      report?.({ stage: "fetch", count: 0, total });
      const [documents, { createGroupPrintPdf }] = await Promise.all([
        collectFiles(file.documents, (item) => loadFile(item, signal),
          (count) => report?.({ stage: "fetch", count, total }), signal),
        import("./group-print-pdf"),
      ]);
      return { blob: await createGroupPrintPdf(documents, signal, report), pdf: true };
    }
    return await loadFile(file, signal);
  } catch {
    return "unavailable";
  }
}

function WorksheetViewer({ request, locale, title, autoPrint, groupPrint, thumbnail, close }: {
  request: Promise<FileResult>;
  groupPrint: boolean;
  locale: Locale;
  title: string;
  autoPrint: boolean;
  thumbnail?: string | null;
  close: () => void;
}) {
  const [result, setResult] = useState<{ url: string; pdf: boolean; type: string } | "login_required" | "unavailable">();
  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    void request.then((file) => {
      if (!active) return;
      if (typeof file === "string") {
        setResult(file);
      } else {
        objectUrl = URL.createObjectURL(file.blob);
        setResult({ url: objectUrl, pdf: file.pdf, type: file.blob.type });
      }
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [request]);

  const he = locale === "he";
  const file = typeof result === "object" ? result : undefined;
  const status = result === "login_required" ? (
    <div className="gate-sheet" role="status">
      <span className="sheet-grabber" aria-hidden="true" />
      {thumbnail ? <img className="gate-sheet__thumb" src={thumbnail} alt="" /> : null}
      <h2>{title}</h2>
      <p>{he
        ? "הצפייה, ההורדה וההדפסה של דפי העבודה פתוחות לאחר התחברות עם Google — כך החומרים נשארים למטפלות ולצוותים."
        : "عرض أوراق العمل وتنزيلها وطباعتها متاح بعد تسجيل الدخول عبر Google — لتبقى المواد للمعالجات والفرق."}</p>
      <Link className="button" href={`/${locale}/login`} onClick={hapticTap}>
        {he ? "התחברות עם Google" : "تسجيل الدخول عبر Google"}
      </Link>
      <p className="gate-sheet__free">{he
        ? "כל התוכן המקצועי באתר — קבוצות האותיות, ההדרכה והטיפים — פתוח לקריאה בלי התחברות."
        : "كل المحتوى المهني في الموقع — مجموعات الحروف والإرشاد والنصائح — مفتوح للقراءة دون تسجيل دخول."}</p>
    </div>
  ) : result === "unavailable" ? (
    <div className="gate-sheet" role="alert">
      <h2>{title}</h2>
      <p>{he ? "לא ניתן לפתוח את דף העבודה כרגע. נסו שוב בעוד רגע." : "تعذر فتح ورقة العمل حالياً. حاولوا مرة أخرى بعد قليل."}</p>
    </div>
  ) : (
    <div className="gate-sheet" role="status" aria-label={he ? "דף העבודה נטען" : "جارٍ تحميل ورقة العمل"}>
      <span className="skeleton skeleton--card" aria-hidden="true" />
      <p>{he ? "דף העבודה נטען…" : "جارٍ تحميل ورقة العمل…"}</p>
    </div>
  );

  return <DocumentPreview autoPrint={autoPrint} locale={locale} title={title}
    mimeType={file?.type} url={file?.url} pdf={file?.pdf} status={status} onClose={close} groupPrint={groupPrint} />;
}

export function useWorksheetViewer(locale: Locale) {
  const [selection, setSelection] = useState<{ request: Promise<FileResult>; title: string; autoPrint: boolean; groupPrint: boolean; thumbnail?: string | null }>();
  function open(id: string, title: string, autoPrint = false, thumbnail?: string | null) {
    hapticTap();
    setSelection({ request: requestWorksheet(id, locale), title, autoPrint, groupPrint: id.startsWith("print-group-"), thumbnail });
  }
  const viewer = selection && <WorksheetViewer {...selection} locale={locale} close={() => setSelection(undefined)} />;
  return { open, viewer };
}

export function ProtectedWorksheetButton({ id, title, locale, className, children, autoPrint = false }: {
  id: string;
  title: string;
  locale: Locale;
  className?: string;
  children: ReactNode;
  autoPrint?: boolean;
}) {
  const { open, viewer } = useWorksheetViewer(locale);
  return <>
    <button type="button" className={className} onClick={() => open(id, title, autoPrint)}>{children}</button>
    {viewer}
  </>;
}
