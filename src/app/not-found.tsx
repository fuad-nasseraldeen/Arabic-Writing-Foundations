import type { Metadata } from "next";
import { NotFoundView } from "@/components/design/NotFoundView";

export const metadata: Metadata = {
  title: "העמוד לא נמצא | קדם־כתיבה בערבית",
  description: "העמוד שחיפשתם לא קיים במדריך. חזרו לדף הבית או עברו לאותיות בקבוצות.",
};

export default function NotFound() {
  return <NotFoundView />;
}
