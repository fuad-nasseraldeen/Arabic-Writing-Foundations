import Link from "next/link";
import type { Locale } from "@/i18n/config";

export function ObservationButton({ locale, className, print = false, label }: {
  locale: Locale;
  className?: string;
  print?: boolean;
  label?: string;
}) {
  const title = locale === "he" ? "דף תצפית" : "ورقة الملاحظة";
  return <Link className={className} href={`/observation/${locale}${print ? "?print=1" : ""}`}>
    {label || title}
  </Link>;
}
