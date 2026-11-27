export interface WeddingInstantConfig {
  /** اسم العريس والعروسة بالتهجئة الدقيقة */
  coupleNames: string;
  /** مسار الصورة الحقيقية داخل ملفات المشروع */
  couplePhotoPath: string;
  /** وصف الصورة */
  couplePhotoAlt: string;
  /** يوم الفرح (اتركه فارغًا "" لإخفائه) */
  weddingDayLabel: string;
  /** تاريخ الفرح (اتركه فارغًا "" لإخفائه) */
  weddingDateDisplay: string;
  /** ساعة الفرح (اتركها فارغة "" لإخفائها) */
  weddingTime: string;
  /** اسم القاعة (اتركه فارغًا "" لإخفائه) */
  venueName: string;
  /** المدينة أو العنوان المختصر (اتركه فارغًا "" لإخفائه) */
  venueAddress: string;
  /** رابط خرائط جوجل للقاعة — يظهر زر «ودّيني عالقاعة» عند وجود الرابط */
  googleMapsUrl: string;
}

/**
 * ملف الإعدادات الموحّد لدعوة فرح يوسف وساره
 * عدّل أي تفصيلة هنا بسهولة — وأي حقل تتركه فارغًا ("") سيختفي تلقائيًا من الدعوة.
 */
export const weddingConfig: WeddingInstantConfig = {
  coupleNames: 'يوسف وساره',
  couplePhotoPath: './assets/aistudio/f9471b94-4e45-47dc-9056-c89fa5360cd8_34f5315e.jpg',
  couplePhotoAlt: 'صورة يوسف وساره',
  weddingDayLabel: 'الجمعة',
  weddingDateDisplay: '١٨ ديسمبر ٢٠٢٦',
  weddingTime: '٧:٠٠ مساءً',
  venueName: 'سينما وقاعة الياسمين',
  venueAddress: 'القاهرة',
  googleMapsUrl: 'https://maps.google.com/?q=Cairo+Egypt',
};
