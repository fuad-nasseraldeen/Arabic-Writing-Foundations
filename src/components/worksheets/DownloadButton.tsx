"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { downloadName } from "./DocumentPreview";

type Source = { id: string; title: string } | { url: string; title: string };

async function readSource(source: Source, locale: Locale) {
  if ("id" in source) {
    const { requestWorksheet } = await import("./ProtectedWorksheet");
    const file = await requestWorksheet(source.id, locale);
    if (typeof file !== "string") return file.blob;
  } else {
    const response = await fetch(source.url);
    if (response.ok) {
      const blob = await response.blob();
      if (/^(application\/pdf|image\/(jpeg|webp|png))$/i.test(blob.type)) return blob;
      if (blob.type === "application/octet-stream") {
        const extension = new URL(source.url, location.href).pathname.split(".").pop()?.toLowerCase();
        const types: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
        if (extension && Object.hasOwn(types, extension)) return blob.slice(0, blob.size, types[extension]);
      }
    }
  }
  throw new Error("File unavailable");
}

export function DownloadButton({ locale, title, files, label, className = "outline-button", archive = false }: {
  locale: Locale;
  title: string;
  files: Source[];
  label?: string;
  className?: string;
  archive?: boolean;
}) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const he = locale === "he";
  async function download() {
    setState("busy");
    try {
      let blob: Blob;
      if (archive || files.length > 1) {
        const { zipSync } = await import("fflate");
        const entries: Record<string, Uint8Array> = {};
        for (const [index, source] of files.entries()) {
          const file = await readSource(source, locale);
          const name = downloadName(source.title, file.type);
          entries[`${String(index + 1).padStart(3, "0")}-${name}`] = new Uint8Array(await file.arrayBuffer());
        }
        blob = new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], { type: "application/zip" });
      } else {
        blob = await readSource(files[0], locale);
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = downloadName(title, blob.type);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setState("idle");
    } catch {
      setState("error");
    }
  }
  if (!files.length) return null;
  return <>
    <button type="button" className={className} onClick={download} disabled={state === "busy"}
      aria-busy={state === "busy"} title={title}>
      <Download size={17} aria-hidden="true" />
      {state === "busy" ? (he ? "מכין…" : "جارٍ التحضير…") : label || (he ? "הורדה" : "تنزيل")}
    </button>
    {state === "error" && <small role="alert">{he ? "ההורדה נכשלה. נסו שוב." : "تعذّر التنزيل. حاولوا مجددًا."}</small>}
  </>;
}
