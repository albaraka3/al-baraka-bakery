/**
 * مشاهد الفيديو مبنية على فحص إطارات الملف الأصلي al-baraka-intro.mp4.
 * الفيديو 24fps ومدته 10.041667 ثانية. القيم أدناه تطابق أول إطار ظاهر
 * في كل انتقال (الإطارات 71 و117 و167). عند استبدال الملف، أعد فحص الحدود.
 */
export const videoScenes = [
  {
    id: 'kneading', start: 0, end: 2.958333,
    title: { ar: 'عجن وتشكيل العجين', en: 'Kneading the dough' },
    description: { ar: 'تُظهر اللقطة اليدين أثناء عجن العجين وتجهيزه.', en: 'The footage shows hands kneading and preparing the dough.' }
  },
  {
    id: 'flour', start: 2.958333, end: 4.875,
    title: { ar: 'نثر الدقيق على العجين', en: 'Dusting the dough with flour' },
    description: { ar: 'تنتقل اللقطة إلى نثر الدقيق على سطح العجين.', en: 'The scene moves to flour being sprinkled over the dough.' }
  },
  {
    id: 'oven', start: 4.875, end: 6.958333,
    title: { ar: 'إدخال الصينية إلى الفرن', en: 'Placing the tray in the oven' },
    description: { ar: 'تظهر الصينية وهي تُوضع داخل الفرن.', en: 'The tray is shown being placed inside the oven.' }
  },
  {
    id: 'loaf', start: 6.958333, end: 10.041667,
    title: { ar: 'عرض الرغيف المخبوز', en: 'Presenting the baked loaf' },
    description: { ar: 'يظهر الخباز حاملاً رغيفاً بعد خروجه من الفرن.', en: 'The baker is shown holding a loaf after baking.' }
  }
];
