"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

export function PrintButton({ locale }: { locale: Locale }) {
  const [busy, setBusy] = useState(false);
  const he = locale === "he";

  async function printPages() {
    setBusy(true);
    try {
      const pages = document.querySelectorAll<HTMLImageElement>("#observation-pages img");
      await Promise.all(Array.from(pages, (page) => {
        page.loading = "eager";
        return page.decode();
      }));
      window.print();
    } catch {
      window.location.assign("/guidance/observation.pdf");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (new URLSearchParams(location.search).get("print") !== "1") return;
    const timer = window.setTimeout(printPages, 0);
    return () => clearTimeout(timer);
  }, []);

  return <button type="button" disabled={busy} onClick={printPages}>
    {busy ? (he ? "מכין…" : "جارٍ التحضير…") : (he ? "הדפסה" : "طباعة")}
  </button>;
}
