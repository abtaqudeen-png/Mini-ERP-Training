# نظام إدارة الفواتير — Mini-ERP-Training

تطبيق سطح مكتب لإدارة الفواتير، بواجهة عربية RTL وهوية زرقاء مؤسسية،
مبني بـ React وTypeScript وVite وAnt Design 6، ومجهز للعمل دون إنترنت
داخل غلاف Tauri على Windows في مرحلة لاحقة.

## الحالة الحالية

- مكتبة مكونات مشتركة موحدة: 14 مكونًا فوق Ant Design 6.
- اللغة العربية الرسمية `arEG` واتجاه RTL وخط Tajawal المحلي.
- هيكل تطبيق عام: قائمة جانبية وشريط علوي ومنطقة محتوى.
- نظام مسارات React Router بتحميل كسول للصفحات ومعالجة أخطاء وحالات تحميل.
- اختبارات Vitest وReact Testing Library وقصص Storybook للمكونات.

الشاشات التجارية (فواتير، عملاء، منتجات) لم تُبنَ بعد؛ تُبنى في المراحل
التالية فوق هذا الأساس.

## الأوامر

```bash
pnpm install          # تثبيت الحزم
pnpm dev              # تشغيل التطوير
pnpm test:run         # تشغيل الاختبارات
pnpm exec tsc -b      # فحص الأنواع
pnpm build            # بناء الإنتاج
pnpm storybook        # تشغيل Storybook
pnpm build-storybook  # بناء Storybook
```

## التوثيق

- `docs/app-architecture.md` — معمارية التطبيق والمسارات والهيكل وTauri.
- `docs/ui-components.md` — توثيق المكونات المشتركة.
- `docs/performance.md` — معايير أداء الواجهات.
- `docs/shared-components-completion-report.md` — تقرير إكمال المكونات المشتركة.
- `docs/app-foundation-report.md` — تقرير تهيئة أساس التطبيق.
