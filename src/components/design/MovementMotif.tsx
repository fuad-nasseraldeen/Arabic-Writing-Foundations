import Link from "next/link";
import type { Locale } from "@/i18n/config";

/**
 * The site's visual identity comes from the method itself: each of the
 * six movement groups gets one hand-drawn-feel SVG motif (single stroke
 * style, dotted tracing path + direction arrow) instead of a generic
 * line icon in a rounded square.
 */
export type MovementGroupId =
  | "rain"
  | "wheel"
  | "soup"
  | "slide"
  | "butterfly"
  | "egg";

export const movementGroups: Array<{
  id: MovementGroupId;
  he: string;
  ar: string;
  letters: string;
  sample: string;
}> = [
  { id: "rain", he: "קבוצת הגשם", ar: "مجموعة المطر", letters: "ا ب ت ث ك ل", sample: "ا" },
  { id: "wheel", he: "קבוצת הגלגל", ar: "مجموعة العجلة", letters: "م و ه ف ق", sample: "م" },
  { id: "soup", he: "קבוצת המרקיה", ar: "مجموعة صحن الشوربة", letters: "س ش ن", sample: "س" },
  { id: "slide", he: "קבוצת המגלשה", ar: "مجموعة الزحليقة", letters: "د ذ ر ز", sample: "ر" },
  { id: "butterfly", he: "קבוצת הפרפר", ar: "مجموعة الفراشة", letters: "ج ح خ ع غ ي", sample: "ج" },
  { id: "egg", he: "קבוצת הביצה", ar: "مجموعة البيضة", letters: "ص ض ط ظ", sample: "ص" },
];

const paths: Record<MovementGroupId, React.ReactNode> = {
  /* rain: vertical strokes falling to the baseline */
  rain: (
    <>
      <path d="M18 10v34" />
      <path d="M34 6v38" />
      <path d="M50 12v32" />
      <path d="M34 44l-4-6m4 6 4-6" />
    </>
  ),
  /* wheel: a circle traced in one motion */
  wheel: (
    <>
      <circle cx="34" cy="28" r="17" strokeDasharray="3 5" />
      <path d="M34 11a17 17 0 0 1 15 9" />
      <path d="M50 14v7h-7" />
    </>
  ),
  /* soup bowl: open curve resting on the baseline */
  soup: (
    <>
      <path d="M12 22h44" strokeDasharray="3 5" />
      <path d="M14 22c2 13 10 20 20 20s18-7 20-20" />
      <path d="M50 16l4 6-7 1" />
    </>
  ),
  /* slide: diagonal descent below the line */
  slide: (
    <>
      <path d="M12 14h20" strokeDasharray="3 5" />
      <path d="M32 14c4 12 10 20 22 26" />
      <path d="M47 40h8l-3-6" />
    </>
  ),
  /* butterfly: two mirrored loops */
  butterfly: (
    <>
      <path d="M34 12c-9-7-20-3-19 6 1 8 11 10 19 4" />
      <path d="M34 22c8 6 18 4 19-4 1-9-10-13-19-6" strokeDasharray="3 5" />
      <path d="M34 12v30" />
    </>
  ),
  /* egg: closed oval sitting on the baseline */
  egg: (
    <>
      <ellipse cx="34" cy="27" rx="14" ry="18" strokeDasharray="3 5" />
      <path d="M34 9a18 14 0 0 1 13 8" />
      <path d="M48 11v7h-7" />
    </>
  ),
};

export function MovementMotif({
  group,
  size = 56,
}: {
  group: MovementGroupId;
  size?: number;
}) {
  return (
    <svg
      className={`movement-motif movement-motif--${group}`}
      viewBox="0 0 68 56"
      width={size}
      height={Math.round((size * 56) / 68)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* ruled baseline every motif writes on */}
      <path className="movement-motif__baseline" d="M6 46h56" strokeWidth="1.4" />
      <g className="movement-motif__draw">{paths[group]}</g>
    </svg>
  );
}

/**
 * Hero writing animation (gsap/anatomy idea, implemented with plain
 * SVG + CSS so no external skill or library is needed): the letter ب
 * is traced right-to-left along a dotted path, a moving pencil dot
 * follows the stroke, and the nuqta lands last. Reduced-motion users
 * get the static dotted tracing sheet (see app-feel.css).
 */
export function HeroWritingAnimation() {
  const stroke = "M238 92c0 52-34 86-78 86s-78-34-78-86";
  return (
    <svg
      className="hero-write"
      viewBox="0 0 320 260"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* ruled notebook lines */}
      <path className="hero-write__rule" d="M24 72h272M24 132h272M24 192h272" />
      {/* large ghost letterform behind the tracing path */}
      <text className="hero-write__glyph" x="160" y="178" textAnchor="middle" lang="ar">
        ب
      </text>
      {/* dotted tracing guide */}
      <path className="hero-write__guide" d={stroke} />
      {/* solid stroke that draws itself over the guide */}
      <path className="hero-write__stroke" d={stroke} pathLength={100} />
      {/* start marker: where the hand begins */}
      <circle className="hero-write__start" cx="238" cy="92" r="13" />
      <text className="hero-write__start-label" x="238" y="97" textAnchor="middle">
        1
      </text>
      {/* direction arrow at the end of the stroke */}
      <path className="hero-write__arrow" d="M82 92l-9 14m9-14 13 7" />
      {/* the nuqta (dot) lands after the bowl */}
      <circle className="hero-write__nuqta" cx="160" cy="222" r="8" />
      {/* moving pencil dot following the stroke */}
      <circle className="hero-write__pencil" r="7">
        <animateMotion dur="4.6s" repeatCount="indefinite" path={stroke} />
      </circle>
    </svg>
  );
}

/** The six groups as one editorial strip — motif, big letterform, name. */
export function MovementGroupStrip({ locale }: { locale: Locale }) {
  const he = locale === "he";
  return (
    <section className="group-strip container" aria-label={he ? "שש קבוצות התנועה" : "مجموعات الحركة الست"}>
      <div className="group-strip__head">
        <h2>{he ? "שש קבוצות תנועה, לא סדר האלף־בית" : "ست مجموعات حركة، لا ترتيب الأبجدية"}</h2>
        <p>
          {he
            ? "האותיות נלמדות לפי התנועה שהיד עושה: קווים יורדים, עיגולים, קערות ומגלשות. בחרו קבוצה כדי לראות את הרצף והדפים שלה."
            : "تُتعلَّم الحروف بحسب حركة اليد: خطوط نازلة، دوائر، أطباق ومنزلقات. اختاروا مجموعة لعرض تسلسلها وأوراقها."}
        </p>
      </div>
      <div className="group-strip__grid">
        {movementGroups.map((group) => (
          <Link
            key={group.id}
            className={`group-tile group-tile--${group.id}`}
            href={`/${locale}/letters?group=${group.id}`}
          >
            <MovementMotif group={group.id} />
            <span className="group-tile__letter" lang="ar" aria-hidden="true">
              {group.sample}
            </span>
            <span className="group-tile__name">{he ? group.he : group.ar}</span>
            <span className="group-tile__letters" lang="ar">
              {group.letters}
            </span>
            <span className="group-tile__flow" aria-hidden="true">
              <i className="group-tile__flow-start">1</i>
              <i className="group-tile__flow-line" />
              <i className="group-tile__flow-end">←</i>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
