# نظام إدارة الفواتير — Mini-ERP-Training

تطبيق سطح مكتب لإدارة الفواتير، بواجهة عربية RTL وهوية زرقاء مؤسسية،
مبني بـ React وTypeScript وVite وAnt Design 6، داخل غلاف Tauri 2
يعمل دون إنترنت على Windows.

## الحالة الحالية

- مكتبة مكونات مشتركة موحدة: 14 مكونًا فوق Ant Design 6.
- اللغة العربية الرسمية `arEG` واتجاه RTL وخط Tajawal المحلي.
- هيكل تطبيق عام: قائمة جانبية وشريط علوي ومنطقة محتوى.
- نظام مسارات React Router بتحميل كسول للصفحات ومعالجة أخطاء وحالات تحميل.
- اختبارات Vitest وReact Testing Library وقصص Storybook للمكونات.
- غلاف سطح مكتب Tauri 2 في `src-tauri/` بنافذة حدها الأدنى 1024×640.
- شاشة تسجيل الدخول LOGIN-001 أول شاشة عند التشغيل، في المسار
  `/login` ببيانات وهمية (اسم المستخدم `admin`، كلمة المرور
  `admin123`)؛ المسارات الداخلية محمية قبل الدخول.
- لوحة التحكم DASH-001 في المسار الرئيسي: مؤشرات رئيسية وفلتر زمني
  وخمسة أقسام قابلة للطي بتفضيلات محفوظة، ببيانات وهمية متناسقة.

- إدارة العملاء CUSTOMERS-001 في `/customers`: قائمة وبحث وفلترة
  وفرز وترقيم، وتفاصيل وإضافة وتعديل ببيانات وهمية.

- إدارة المنتجات PRODUCTS-001 في `/products`: قائمة وبحث وفلترة
  بالتصنيف والحالة وفرز وترقيم، وتفاصيل وإضافة وتعديل ببيانات وهمية.

- فاتورة المبيعات SALES-INVOICE-001 في `/sales-invoice`: إنشاء
  وإصدار وإلغاء ومعاينة A4/80مم ببيانات وهمية، بحسابات هللات
  وترقيم سنوي ومنع تكرار.
- قائمة الفواتير INVOICES-LIST-001 في `/invoices`: بحث وتصفية
  وتفاصيل ومعاينة وطباعة وإلغاء موثق، مرتبطة بخدمة الفواتير نفسها.
- إعدادات النظام SETTINGS-001 في `/settings`: بيانات المنشأة
  والرقم الضريبي ونسبة الضريبة وحد الاستثناء، محفوظة محليًا
  وتغذي الفواتير والحسابات والمعاينة.

بذلك اكتملت شاشات الخطة الأصلية السبع؛ البيانات وهمية في ذاكرة
الجلسة عدا الإعدادات وتفضيلات لوحة التحكم المحفوظة محليًا، وشارة
«بيانات تجريبية» ظاهرة في الهيكل. التقرير النهائي:
`docs/final-completion-report.md`.

## الأوامر

```bash
pnpm install          # تثبيت الحزم
pnpm dev              # تشغيل التطوير
pnpm test:run         # تشغيل الاختبارات
pnpm exec tsc -b      # فحص الأنواع
pnpm build            # بناء الإنتاج
pnpm storybook        # تشغيل Storybook
pnpm build-storybook  # بناء Storybook
pnpm tauri:dev        # تشغيل التطبيق المكتبي للتطوير (يتطلب Rust)
pnpm tauri:build      # بناء نسخة Windows ومثبتاتها NSIS/MSI
```

## التوثيق

- `docs/app-architecture.md` — معمارية التطبيق والمسارات والهيكل وTauri.
- `docs/ui-components.md` — توثيق المكونات المشتركة.
- `docs/performance.md` — معايير أداء الواجهات.
- `docs/shared-components-completion-report.md` — تقرير إكمال المكونات المشتركة.
- `docs/app-foundation-report.md` — تقرير تهيئة أساس التطبيق.
- `docs/tauri-setup-report.md` — تقرير إنشاء غلاف Tauri 2 ومتطلبات Windows.
- `docs/screens.md` — سجل الشاشات ومعرفاتها ومساراتها وحالتها.
- `docs/login-001-report.md` — تقرير تنفيذ شاشة تسجيل الدخول LOGIN-001.
- `docs/dashboard-001-report.md` — تقرير تنفيذ لوحة التحكم DASH-001.
- `docs/customers-001-report.md` — تقرير تنفيذ إدارة العملاء CUSTOMERS-001.
- `docs/products-001-report.md` — تقرير تنفيذ إدارة المنتجات PRODUCTS-001.
- `docs/sales-invoice-001-spec.md` — مواصفات فاتورة المبيعات المعتمدة.
- `docs/sales-invoice-001-report.md` — تقرير تنفيذ فاتورة المبيعات SALES-INVOICE-001.
- `docs/invoices-list-001-report.md` — تقرير تنفيذ قائمة الفواتير INVOICES-LIST-001.
- `docs/settings-001-report.md` — تقرير تنفيذ إعدادات النظام SETTINGS-001.
- `docs/final-completion-report.md` — تقرير إكمال المشروع النهائي.
