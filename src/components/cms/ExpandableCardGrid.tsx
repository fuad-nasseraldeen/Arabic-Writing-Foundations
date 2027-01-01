"use client";

import { useEffect, useMemo, useState } from "react";
import { DownloadButton } from "@/components/worksheets/DownloadButton";
import { normalizeSiteItemForRendering } from "./card-content";
import { CardFooter } from "./CardFooter";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { local, type SiteItem } from "@/lib/cms-shared";
import { AddItemCard, InlineItemEditor } from "./InlineItemEditor";
import { useCmsEditMode } from "./CmsAdminProvider";
import { CmsCard } from "./CmsCard";

const copy = {
  he: {
    back: "חזרה",
    home: "דף הבית",
    items: "פריטים",
    empty: "אין עדיין פריטים ברמה זו",
    addChild: "הוסף תוכן ל־",
  },
  ar: {
    back: "رجوع",
    home: "الصفحة الرئيسية",
    items: "عناصر",
    empty: "لا توجد عناصر في هذا المستوى بعد",
    addChild: "إضافة محتوى إلى ",
  },
};
const itemColumns = (item: SiteItem | undefined, fallback: number) =>
  Math.min(4, Math.max(1, Number(item?.settings?.childColumns) || fallback));

function DrilldownCard({
  item,
  locale,
  childItems,
  onOpen,
  forceGroup,
  mobileLast,
}: {
  item: SiteItem;
  locale: Locale;
  childItems: SiteItem[];
  onOpen: (item: SiteItem) => void;
  forceGroup: boolean;
  mobileLast: boolean;
}) {
  return <CmsCard item={item} locale={locale} childCount={childItems.length} onOpenGroup={() => onOpen(item)} forceGroup={forceGroup} className={`drilldown-card ${item.variant || "default"}${mobileLast ? " mobile-last-card" : ""}`} adminControls={<InlineItemEditor locale={locale} item={item} childItems={childItems} />} />;
}

export function ExpandableCardGrid({
  locale,
  items,
  columns,
  addLabel,
  sectionId,
  rootLabel,
  emptyItemsAreGroups = false,
  toolsItemId,
}: {
  locale: Locale;
  items: SiteItem[];
  columns: number;
  addLabel: string;
  sectionId: string;
  rootLabel: string;
  /** A collection of groups may open an empty group before it has child content. */
  emptyItemsAreGroups?: boolean;
  toolsItemId?: string;
}) {
  const editing = useCmsEditMode(),
    l = copy[locale];
  const byId = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );
  const valid = (id: string | null) => (id && byId.has(id) ? id : null);
  const [currentId, setCurrentId] = useState<string | null>(() =>
    typeof window === "undefined"
      ? null
      : valid(new URLSearchParams(window.location.search).get("group")),
  );
  const [leaving, setLeaving] = useState(false),
    [direction, setDirection] = useState<"forward" | "back">("forward");
  useEffect(() => {
    const onPopState = () =>
      setCurrentId(
        valid(new URLSearchParams(window.location.search).get("group")),
      );
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [byId]);
  const trail = useMemo(() => {
    const result: SiteItem[] = [];
    let node = currentId ? byId.get(currentId) : undefined;
    const seen = new Set<string>();
    while (node && !seen.has(node.id)) {
      result.unshift(node);
      seen.add(node.id);
      node = node.parent_id ? byId.get(node.parent_id) : undefined;
    }
    return result;
  }, [currentId, byId]);
  const current = currentId ? byId.get(currentId) : undefined;
  const visible = items.filter((item) =>
    currentId ? item.parent_id === currentId : !item.parent_id,
  );
  const folderFiles = useMemo(() => {
    const files: { title: string; url: string }[] = [];
    if (toolsItemId && (!current || current.id === toolsItemId)) {
      files.push({ title: locale === "he" ? "דף תצפית" : "ورقة الملاحظة", url: "/guidance/observation.pdf" });
      files.push({ title: locale === "he" ? "ניתוח פעילות של כתיבת אותיות בערבית" : "تحليل نشاط كتابة الحروف العربية", url: "/guidance/workshop.pdf" });
    }
    const visited = new Set<string>();
    function collect(item: SiteItem) {
      if (visited.has(item.id)) return;
      visited.add(item.id);
      for (const block of normalizeSiteItemForRendering(item).blocks) {
        if ((block.type === "pdf" || block.type === "image") && block.media.url) {
          files.push({ title: block.media.displayName || local(item, "title", locale), url: block.media.url });
        }
      }
      items.filter((child) => child.parent_id === item.id).forEach(collect);
    }
    if (current) collect(current);
    else items.filter((item) => !item.parent_id).forEach(collect);
    return files;
  }, [items, current, locale, toolsItemId]);
  const navigate = (next: string | null, nextDirection: "forward" | "back") => {
    if (next === currentId) return;
    setDirection(nextDirection);
    setLeaving(true);
    window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (next) params.set("group", next);
      else params.delete("group");
      const url = `${window.location.pathname}${params.size ? `?${params}` : ""}`;
      window.history.pushState({}, "", url);
      setCurrentId(valid(next));
      setLeaving(false);
    }, 220);
  };
  const contextualAdd = currentId
    ? `${l.addChild}${local(current!, "title", locale)}`
    : addLabel;
  return (
    <section
      className={`drilldown-collection motion-${direction}`}
      aria-live="polite"
    >
      <nav
        className="hierarchy-nav"
        aria-label={locale === "he" ? "מיקום בהיררכיה" : "الموقع في التسلسل"}
      >
        {currentId && (
          <div className="hierarchy-shortcut">
            <button
              className="text-nav-action hierarchy-back"
              type="button"
              onClick={() => navigate(current?.parent_id || null, "back")}
            >
              {locale === "he" ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
              <span>{l.back}</span>
            </button>
          </div>
        )}
        <ol className="hierarchy-breadcrumb">
          <li>
            <Link className="text-nav-action hierarchy-home" href={`/${locale}`}>
              {l.home}
            </Link>
          </li>
          <li>
            {currentId ? (
              <button className="text-nav-action" type="button" onClick={() => navigate(null, "back")}>
                {rootLabel}
              </button>
            ) : <span aria-current="page">{rootLabel}</span>}
          </li>
          {trail.map((node, index) => (
            <li key={node.id}>
              {index === trail.length - 1 ? (
                <span aria-current="page">{local(node, "title", locale)}</span>
              ) : (
                <button className="text-nav-action" type="button" onClick={() => navigate(node.id, "back")}>
                  {local(node, "title", locale)}
                </button>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <DownloadButton key={currentId || "root"} locale={locale} archive files={folderFiles}
        title={current ? local(current, "title", locale) : rootLabel}
        label={locale === "he" ? "הורדת קבצי התיקייה (ZIP)" : "تنزيل ملفات المجلد (ZIP)"} />
      {current && (
        <h2 className="drilldown-title">{local(current, "title", locale)}</h2>
      )}
      <div
        className={`drilldown-grid ${leaving ? "is-leaving" : ""}`}
        style={
          {
            "--drilldown-columns": itemColumns(current, columns),
          } as React.CSSProperties
        }
      >
        {visible.map((item) => item.id === toolsItemId && !editing ? (
          <article key={item.id} className="cms-card cms-card--interactive drilldown-card mobile-last-card">
            <Link className="cms-card__surface" href={`/${locale}/resources/tools`}>
              <div className="cms-card__main">
                <div className="card-content guidance-entry">
                  <h2 className="card-content__title card-content__space--normal">{local(item, "title", locale)}</h2>
                  <div className="card-content__block card-content__space--normal">
                    <p>{locale === "he" ? "הסבר קצר על העבודה עם המדריך, מצגת סדנה ודף תצפית." : "شرح موجز لكيفية استخدام الدليل، وعرض للورشة، وورقة ملاحظة."}</p>
                  </div>
                </div>
              </div>
              <CardFooter blocks={[]} locale={locale} childCount={3} showItemCount />
            </Link>
          </article>
        ) : (
          <DrilldownCard
            key={item.id}
            item={item}
            locale={locale}
            childItems={items.filter(
              (candidate) => candidate.parent_id === item.id,
            )}
            onOpen={(node) => navigate(node.id, "forward")}
            forceGroup={emptyItemsAreGroups && !currentId}
            mobileLast={item.id === toolsItemId}
          />
        ))}
        {editing && (
          <AddItemCard
            locale={locale}
            sectionId={sectionId}
            parentId={currentId || undefined}
            label={contextualAdd}
          />
        )}
      </div>
      {!visible.length && !editing && (
        <p className="drilldown-empty">{l.empty}</p>
      )}
    </section>
  );
}
