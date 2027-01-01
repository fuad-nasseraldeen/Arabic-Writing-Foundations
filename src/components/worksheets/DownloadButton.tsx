"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { AUTH_GATE_ENABLED } from "@/lib/feature-flags";
import { Download } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { downloadName } from "./DocumentPreview";
import { useDownload, type Progress } from "./DownloadProgress";
import { collectFiles } from "./collect-files";

type Source = { id: string; title: string } | { url: string; title: string };

async function readArchiveEntry(source: Source, locale: Locale, signal: AbortSignal) {
  for (let attempt = 0; attempt < 2; attempt++) {
    signal.throwIfAborted();
    try {
      const blob = await readSource(source, locale, signal);
      if (blob.size) return blob;
    } catch {
      signal.throwIfAborted();
    }
    if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 600));
  }
  return null;
}

async function readSource(source: Source, locale: Locale, signal: AbortSignal, report?: (p: Progress) => void) {
  if ("id" in source) {
    const { requestWorksheet } = await import("./ProtectedWorksheet");
    const file = await requestWorksheet(source.id, locale, signal, report);
    if (typeof file !== "string") return file.blob;
  } else {
    const response = await fetch(source.url, { signal });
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
  const [busy, setBusy] = useState(false);
  const { user, ready } = useAuth();
  const requiresLogin = AUTH_GATE_ENABLED && files.some((file) => "id" in file);
  const start = useDownload();
  const he = locale === "he";
  async function download() {
    setBusy(true);
    await start(title, async (signal, report) => {
      let blob: Blob;
      const missing: string[] = [];
      if (archive || files.length > 1) {
        const total = files.length;
        report({ stage: "fetch", count: 0, total });
        const [{ Zip, ZipPassThrough }, originals] = await Promise.all([
          import("fflate"),
          collectFiles(files, (source) => readArchiveEntry(source, locale, signal),
            (count) => report({ stage: "fetch", count, total }), signal),
        ]);
        if (!originals.some(Boolean)) throw new Error("No files available");
        const chunks: Blob[] = [];
        const zip = new Zip((error, data) => {
          if (error) throw error;
          chunks.push(new Blob([new Uint8Array(data)]));
        });
        for (const [index, file] of originals.entries()) {
          signal.throwIfAborted();
          report({ stage: "zip", count: index, total });
          if (!file) {
            missing.push(files[index].title);
            continue;
          }
          const name = downloadName(files[index].title, file.type);
          const entry = new ZipPassThrough(`${String(index + 1).padStart(3, "0")}-${name}`);
          zip.add(entry);
          const reader = file.stream().getReader();
          while (true) {
            signal.throwIfAborted();
            const { value, done } = await reader.read();
            if (done) break;
            entry.push(value);
          }
          entry.push(new Uint8Array(), true);
          if (index % 4 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
        }
        report({ stage: "finish" });
        zip.end();
        blob = new Blob(chunks, { type: "application/zip" });
      } else {
        blob = await readSource(files[0], locale, signal, report);
      }
      signal.throwIfAborted();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = downloadName(title, blob.type);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      if (missing.length) return { missing, included: files.length - missing.length };
    });
    setBusy(false);
  }
  if (!files.length) return null;
  if (requiresLogin && ready && !user) {
    return <Link className={className} href={`/${locale}/login`} title={title}>
      <Download size={17} aria-hidden="true" />
      {label || (he ? "התחברות להורדה" : "تسجيل الدخول للتنزيل")}
    </Link>;
  }
  return <button type="button" className={className} onClick={download} disabled={busy || (requiresLogin && !ready)}
      aria-busy={busy} title={title}>
      <Download size={17} aria-hidden="true" />
      {busy ? (he ? "מכין…" : "جارٍ التحضير…") : label || (he ? "הורדה" : "تنزيل")}
    </button>;
}
