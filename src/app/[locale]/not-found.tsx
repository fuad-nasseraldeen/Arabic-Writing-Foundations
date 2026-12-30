import type { Metadata } from "next";
import { NotFoundView } from "@/components/design/NotFoundView";

export const metadata: Metadata = {
  title: "העמוד לא נמצא",
  description: "העמוד שחיפשתם לא קיים במדריך. חזרו לדף הבית או עברו לאותיות בקבוצות.",
};

export default function LocaleNotFound() {
  return <NotFoundView />;
}
