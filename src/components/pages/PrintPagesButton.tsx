"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

export function PrintPagesButton({ locale, documentId }: { locale: Locale; documentId: "observation" | "workshop" }) {
  const [busy, setBusy] = useState(false);
  const he = locale === "he";

  const printPages = useCallback(async () => {
    setBusy(true);
    try {
      const pages = document.querySelectorAll<HTMLImageElement>(`#${documentId}-pages img`);
      await Promise.all(Array.from(pages, (page) => {
        page.loading = "eager";
        return page.decode();
      }));
      window.print();
    } catch {
      window.open(`/guidance/${documentId}.pdf`, "_self");
    } finally {
      setBusy(false);
    }
  }, [documentId]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("print") !== "1") return;
    const timer = window.setTimeout(printPages, 0);
    return () => clearTimeout(timer);
  }, [printPages]);

  return <button type="button" disabled={busy} onClick={printPages}>
    {busy ? (he ? "מכין…" : "جارٍ التحضير…") : (he ? "הדפסה" : "طباعة")}
  </button>;
}
