/**
 * דגלי תכונות מרכזיים / Central feature flags.
 *
 * AUTH_GATE_ENABLED — שער ההתחברות הציבורי.
 * כבוי זמנית לבקשת פואד (2026-12-30): כל מבקר יכול לצפות, להוריד ולהדפיס
 * דפי עבודה בלי רישום או התחברות בג'ימייל, וקישורי ההתחברות מוסתרים מהממשק.
 * מנגנון ההתחברות עצמו לא נמחק: עמוד /login, ה־admin וה־CMS ממשיכים לעבוד
 * בכניסה ישירה לכתובת. כדי להחזיר את השער — לשנות ל־true ולפרוס מחדש.
 *
 * Temporarily off per Fuad (2026-12-30): anonymous visitors can view,
 * download and print worksheets, and sign-in links are hidden from the UI.
 * Auth itself is untouched (direct /login, admin and CMS still work).
 * To re-enable the gate, set this to true and redeploy.
 */
export const AUTH_GATE_ENABLED = false;
