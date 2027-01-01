"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, Minimize } from "lucide-react";
import { GuidanceDownloads } from "@/components/pages/GuidanceDownloads";
import { DownloadProvider } from "@/components/worksheets/DownloadProgress";
import { PrintPagesButton } from "@/components/pages/PrintPagesButton";
import type { Locale } from "@/i18n/config";
import styles from "./workshop.module.css";

const count = 51;
const clamp = (n: number) => Math.min(count, Math.max(1, n));

export function WorkshopViewer({ locale }: { locale: Locale }) {
  const he = locale === "he";
  const [slide, setSlide] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const touch = useRef<React.Touch | null>(null);
  const viewer = useRef<HTMLElement>(null);
  const expandLabel = expanded ? (he ? "יציאה ממסך מלא" : "خروج من ملء الشاشة") : (he ? "מסך מלא" : "ملء الشاشة");

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.target instanceof HTMLInputElement) return;
      switch (event.key) {
        case "PageDown": case "ArrowLeft": case "ArrowDown": setSlide(n => clamp(n + 1)); break;
        case "PageUp": case "ArrowRight": case "ArrowUp": setSlide(n => clamp(n - 1)); break;
        case "Home": setSlide(1); break;
        case "End": setSlide(count); break;
        case "Escape": setExpanded(false); break;
        default: return;
      }
      event.preventDefault();
    }
    const sync = () => setExpanded(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("keydown", keydown);
    };
  }, []);

  function toggleSize() {
    setExpanded(!expanded);
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (!expanded) void viewer.current?.requestFullscreen?.().catch(() => {
      // The compact view also works in browsers without native fullscreen.
    });
  }

  return <main ref={viewer} lang={locale} className={styles.viewer} data-expanded={expanded}>
    <DownloadProvider locale={locale}>
      <header>
        <Link href={`/${locale}/resources/tools`}><ChevronRight size={18} />{he ? "כלים להדרכה" : "أدوات للإرشاد"}</Link>
        <GuidanceDownloads locale={locale} documentId="workshop" />
        <PrintPagesButton locale={locale} documentId="workshop" />
      </header>
    </DownloadProvider>
    <div id="workshop-pages" className={styles.slides}
      onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
      onTouchEnd={e => {
        const start = touch.current;
        touch.current = null;
        if (!start || window.visualViewport?.scale !== 1) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > Math.max(40, Math.abs(dy))) setSlide(n => clamp(n + Math.sign(dx)));
      }}>
      {Array.from({ length: count }, (_, i) => (
        <Image key={i} src={`/guidance/workshop/${i + 1}.webp`} width={1600} height={900}
          unoptimized alt={he ? `שקופית ${i + 1}` : `شريحة ${i + 1}`}
          data-current={slide === i + 1} loading={Math.abs(slide - i - 1) <= 1 ? "eager" : "lazy"}
          fetchPriority={slide === i + 1 ? "high" : "auto"} />
      ))}
    </div>
    <footer>
      <button type="button" disabled={slide === 1} aria-label={he ? "השקופית הקודמת" : "الشريحة السابقة"}
        onClick={() => setSlide(clamp(slide - 1))}><ChevronRight /></button>
      <input type="range" min={1} max={count} value={slide} aria-label={he ? "מעבר לשקופית" : "الانتقال إلى شريحة"}
        onChange={event => setSlide(Number(event.target.value))} />
      <output dir="ltr" aria-live="polite">{slide} / {count}</output>
      <button type="button" disabled={slide === count} aria-label={he ? "השקופית הבאה" : "الشريحة التالية"}
        onClick={() => setSlide(clamp(slide + 1))}><ChevronLeft /></button>
      <button type="button" onClick={toggleSize} aria-label={expandLabel} title={expandLabel}>
        {expanded ? <Minimize size={20} /> : <Maximize size={20} />}
      </button>
    </footer>
  </main>;
}
