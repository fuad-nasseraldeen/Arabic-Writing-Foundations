"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/i18n/config";
import { DocumentPreview } from "@/components/worksheets/DocumentPreview";

export function ObservationButton({ locale, className, print = false, label }: {
  locale: Locale;
  className?: string;
  print?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const title = locale === "he" ? "דף תצפית" : "ورقة الملاحظة";
  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      {label || title}
    </button>
    {open && createPortal(<DocumentPreview locale={locale} title={title} pdf groupPrint autoPrint={print}
      url="/guidance/observation.pdf" mimeType="application/pdf" wordUrl="/guidance/observation.docx"
      onClose={() => setOpen(false)} />, document.body)}
  </>;
}
