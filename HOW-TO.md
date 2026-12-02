# فيوتشر لاب: متجر Angular

## تشغيل على جهازك
1. نزّل Node.js (النسخة LTS) من nodejs.org
2. افتح الترمنال داخل الفولدر ده واكتب:
   - `npm install`   (مرة واحدة)
   - `npm start`     (يفتح المتجر على http://localhost:4200 ويتحدّث لوحده)

## تعديل المنتجات والأسعار
- كل المنتجات في ملف واحد: `src/app/products.ts`
- غيّر الاسم والسعر والوصف. `price: null` معناها "السعر عند الطلب"
- الصور في `public/img/` وتكتب مسارها في `img: 'img/اسم-الصورة.jpg'`
- رقم الواتساب والاسم في أول الملف (`SITE`). لما تخلص خلّي `draft: false` عشان الشريط الأصفر يختفي.

## الشكل
- الألوان والتصميم: `src/styles.css`
- الصفحة: `src/app/app.html` | المنطق: `src/app/app.ts` | الأنيميشن: داخل `styles.css` (keyframes) و `reveal.directive.ts`

## النشر (Cloudflare Pages)
- `npm run build` بيطلع الملفات في `dist/futurelab/browser`
- اعمل zip للمحتوى ده وارفعه في Cloudflare Pages > Create deployment

الصور من Pexels (ترخيص حر)، المصادر في `public/PHOTO-CREDITS.md`.
