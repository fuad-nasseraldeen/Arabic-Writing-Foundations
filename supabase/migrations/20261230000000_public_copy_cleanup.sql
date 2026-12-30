-- Public copy cleanup (design pass, 2026-12-30):
-- 1. Replace seeded placeholder descriptions with real, specific copy.
-- 2. Remove an owner-addressed sentence that leaked into a weekly tip.
-- Safe to run more than once; only exact placeholder strings are touched.

update public.site_items
set description_he = 'הדרכה מעשית למרפאות בעיסוק — עקרונות, דוגמאות מהקליניקה והכיתה, וקישור לקבוצות האותיות ולדפי התרגול.'
where description_he = 'המידע המקצועי יתווסף ויעודכן על ידי צוות האתר.';

update public.site_items
set description_ar = 'إرشاد عملي للمعالجات المهنيات — مبادئ وأمثلة من العيادة والصف، وربط بمجموعات الحروف وأوراق التدريب.'
where description_ar like 'ستتم إضافة المعلومات المهنية%';

update public.weekly_tips
set description_he = replace(
  description_he,
  'מתאים מאוד לעיקרון שעליו בנית את קבוצות התנועה שלך',
  'מתאים מאוד לעיקרון שעליו בנויות קבוצות התנועה במדריך'
)
where description_he like '%בנית את קבוצות התנועה שלך%';
