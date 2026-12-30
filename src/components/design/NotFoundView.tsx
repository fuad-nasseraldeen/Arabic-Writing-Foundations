"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MovementMotif } from "./MovementMotif";

/**
 * Branded, localized 404. not-found files receive no params, so the
 * locale is read from the pathname (/ar/... → Arabic, otherwise Hebrew).
 */
export function NotFoundView() {
  const pathname = usePathname() || "";
  const locale = pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "he";
  const he = locale === "he";
  return (
    <div className="container not-found" lang={locale} dir="rtl">
      <span className="not-found__glyph" lang="ar" aria-hidden="true">
        ؟
      </span>
      <MovementMotif group="slide" size={72} />
      <h1>{he ? "העמוד הזה החליק מהשורה" : "انزلقت هذه الصفحة عن السطر"}</h1>
      <p>
        {he
          ? "הקישור שפתחתם לא מוביל לעמוד קיים במדריך — אולי הוא השתנה או נכתב עם שגיאה קטנה. אפשר לחזור לדף הבית או לעבור ישר לאותיות בקבוצות ולדפי העבודה."
          : "الرابط الذي فتحتموه لا يؤدي إلى صفحة موجودة في الدليل — ربما تغيّر أو كُتب بخطأ صغير. يمكنكم العودة إلى الرئيسية أو الانتقال مباشرة إلى الحروف ضمن مجموعات وأوراق العمل."}
      </p>
      <div className="not-found__actions">
        <Link className="button" href={`/${locale}`}>
          {he ? "חזרה לדף הבית" : "العودة إلى الرئيسية"}
        </Link>
        <Link className="outline-button" href={`/${locale}/letters`}>
          {he ? "אותיות בקבוצות" : "الحروف ضمن مجموعات"}
        </Link>
        <Link className="outline-button" href={`/${locale}/worksheets`}>
          {he ? "דפי עבודה" : "أوراق عمل"}
        </Link>
      </div>
    </div>
  );
}
