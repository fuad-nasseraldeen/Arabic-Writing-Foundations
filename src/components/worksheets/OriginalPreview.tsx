"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { requestWorksheet } from "./ProtectedWorksheet";

export function OriginalPreview({ id, locale, fallback }: { id: string; locale: Locale; fallback: string }) {
  const image = useRef<HTMLImageElement>(null);
  const [source, setSource] = useState<string>();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let objectUrl: string | undefined;
    async function load() {
      const file = await requestWorksheet(id, locale);
      if (signal.aborted || typeof file === "string") return;
      objectUrl = URL.createObjectURL(file.blob);
      if (file.pdf) {
        const { renderPrintPages } = await import("./render-print-pages");
        if (signal.aborted) return;
        await renderPrintPages(objectUrl, signal, (page) => {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = URL.createObjectURL(page);
          setSource(objectUrl);
        }, 1);
      } else {
        setSource(objectUrl);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      // Keep the lightweight preview if the original cannot be rendered.
      void load().catch(() => {});
    }, { rootMargin: "350px" });
    if (image.current) observer.observe(image.current);
    return () => {
      observer.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, locale]);
  return <Image ref={image} src={source || fallback} alt="" width={736} height={1040}
    unoptimized onError={() => setSource(undefined)} />;
}
