# فيوتشر لاب: دليل سريع

## تشغيل المتجر على جهازك
1. نزّل Node.js (نسخة LTS) من nodejs.org
2. افتح الترمنال داخل الفولدر واكتب `npm install` (مرة واحدة)
3. جهّز قاعدة البيانات المحلية:
   ```
   npx wrangler d1 execute futurelab_store --local --file=tools/schema.sql
   npx wrangler d1 execute futurelab_store --local --file=tools/seed.sql
   echo 'ADMIN_PASSWORD=test123' > .dev.vars
   ```
4. `npx ng build` وبعدها `npx wrangler pages dev dist/futurelab/browser --port 8788`
5. افتح http://localhost:8788 — واللوحة http://localhost:8788/admin (يوزر `admin` والباسورد اللي حطيته في `.dev.vars`)

## تعديل المنتجات والأسعار
- من لوحة التحكم `/admin` مباشرة: منتجات، أقسام، باقات، وصور.
- مفيش أسعار في الكود. المنتجات بتيجي من قاعدة البيانات عن طريق `/api/catalog`.
- الباقات بتتحسب لوحدها من أسعار البنود (كاميرات + مسجل + باور + سلك + هارد + توصيلات).

## الشكل
- الألوان والتصميم: `src/styles.css`
- الصفحة: `src/app/app.html` | المنطق: `src/app/app.ts` | الأنميشن: داخل `styles.css` و `reveal.directive.ts`

## النشر (Cloudflare Pages)
- `npx ng build` بيطلع الملفات في `dist/futurelab/browser`
- `npx wrangler pages deploy dist/futurelab/browser --branch=v2`
- **لازم** يكون فيه `functions/` — من غيره الموقع مش هيعرض منتجات.
