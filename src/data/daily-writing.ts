export const dailyWritingTitle = {
  he: "יישום הכתיבה בחיי היום-יום",
  ar: "تطبيق الكتابة في الحياة اليومية",
};

export const dailyWritingActivities = [
  { id: "restaurant-menu", he: "תפריט המסעדה שלי", ar: "قائمة مطعمي", tone: "teal" },
  { id: "shopping-list", he: "רשימת הקניות שלי", ar: "قائمة مشترياتي", tone: "olive" },
  { id: "phone-book", he: "ספר הטלפונים שלי", ar: "دليل هاتفي", tone: "blue" },
  { id: "zoo", he: "גן החיות שלי", ar: "حديقة حيواناتي", tone: "green" },
  { id: "birthday-invitation", he: "הזמנה למסיבת יום הולדת", ar: "دعوة إلى حفلة عيد ميلاد", tone: "rose" },
  { id: "travel-suitcase", he: "מזוודת הנסיעות", ar: "حقيبة السفر", tone: "blue", localPdf: true },
  { id: "toy-store", he: "חנות המשחקים שלי", ar: "متجر الألعاب الخاص بي", tone: "peach", localPdf: true },
  { id: "bookstore", he: "חנות הספרים שלי", ar: "متجر الكتب الخاص بي", tone: "purple", localPdf: true },
] as const;

export function dailyWritingOriginal(id: string) {
  const activity = dailyWritingActivities.find((item) => `daily-writing-${item.id}` === id);
  return activity && "localPdf" in activity ? `${activity.id}.pdf` : undefined;
}
