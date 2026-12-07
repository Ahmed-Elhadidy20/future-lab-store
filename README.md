# فيوتشر لاب — متجر كاميرات المراقبة

متجر عربي (RTL) بكاميرات مراقبة ومستلزماتها، بباقات جاهزة، ولوحة تحكم على `/admin` بتعدّل المنتجات والأسعار من غير كود.

- الواجهة: Angular 22 (standalone components + signals)
- البيانات: Cloudflare D1 عن طريق Pages Functions في `functions/api/`
- النشر: Cloudflare Pages

## المكوّنات
```
src/                 تطبيق Angular (الواجهة)
functions/api/       الـAPI: الكتالوج، الباقات، دخول اللوحة، إدارة المنتجات/الأقسام/الباقات
public/              ملفات ثابتة تتنسخ مع البناء: الصور، ولوحة التحكم public/admin/
tools/               مش بيتنشر: schema وseed للتشغيل المحلي
wrangler.toml        إعداد Pages وربط D1
```

## تشغيل على جهازك
```bash
npm install
npx wrangler d1 execute futurelab_store --local --file=tools/schema.sql
npx wrangler d1 execute futurelab_store --local --file=tools/seed.sql
echo 'ADMIN_PASSWORD=test123' > .dev.vars
npx ng build && npx wrangler pages dev dist/futurelab/browser --port 8788
```
المتجر: http://localhost:8788 — اللوحة: http://localhost:8788/admin

`npm start` بيشغّل الواجهة بس على 4200 من غير API، فمش هتظهر منتجات.

## تعديل المنتجات والأسعار
من لوحة `/admin` (منتجات، أقسام، باقات). مفيش أسعار مكتوبة في الكود.

## النشر
```bash
npx ng build
npx wrangler pages deploy dist/futurelab/browser --branch=v2
```
لازم توكن Cloudflare بصلاحية Pages Edit. **مهم:** مجلد `functions/` لازم يكون موجود وقت النشر، وإلا `/api/*` هيقف والموقع مش هيعرض منتجات.
