# تقرير إنشاء وتجهيز غلاف Tauri 2 — نظام إدارة الفواتير

التاريخ: 2026-12-22. نقطة البداية: `66b1c35` (أساس التطبيق: 14 مكوّنًا
مشتركًا، arEG/RTL/Tajawal، React Router بـ`createHashRouter`، AppLayout،
Lazy Loading، 50 اختبارًا ناجحًا، دون أي إعدادات Tauri). تحققت قبل
التغيير أن النسخة المحلية مطابقة تمامًا لأحدث `main` على GitHub
(106 ملفات، لا فروق)، وأعدت تشغيل الاختبارات: 50 ناجحًا.

## 1. إصدار Tauri المستخدم

أحدث إصدارات مستقرة متوافقة وقت التنفيذ:

| الجزء | الإصدار |
|---|---|
| `@tauri-apps/cli` (حزمة تطوير) | 2.13.1 |
| `tauri` (crate) | 2.13.1 |
| `tauri-build` (crate) | 2.8.1 |
| `wry` / `tao` (تبعيات مقفلة في Cargo.lock) | 0.58.2 / 0.38.0 |

لم تُضف حزمة `@tauri-apps/api` لأن الواجهة لا تستدعي أي أمر Tauri بعد،
ولا أي Plugins. بيئة التنفيذ: Linux (Ubuntu 24.04 x86_64)،
Node ‏24.22.1، pnpm ‏10.34.10، Rust ‏1.100.1 (ثُبّت أثناء المهمة؛ لم يكن
موجودًا)، ومكتبات نظام Linux اللازمة لـTauri ثُبّتت للتحقق
(webkit2gtk-4.1 ‏2.52.6، gtk+-3.0 ‏3.24.41).

## 2. الملفات الجديدة والمعدلة

جديدة:

- `src-tauri/Cargo.toml` — حزمة Rust وتبعيتا `tauri`/`tauri-build` فقط.
- `src-tauri/Cargo.lock` — قفل إصدارات تبعيات Rust.
- `src-tauri/build.rs` — استدعاء `tauri_build::build()`.
- `src-tauri/src/main.rs` — نقطة دخول سطح المكتب، دون نافذة طرفية
  إضافية على Windows في الإنتاج.
- `src-tauri/src/lib.rs` — تشغيل `tauri::Builder` دون أوامر أو Plugins.
- `src-tauri/tauri.conf.json` — إعدادات البناء والنافذة والأمان والحزم.
- `src-tauri/capabilities/default.json` — قدرات النافذة الرئيسية بلا
  أي صلاحيات.
- `src-tauri/icons/*` — أيقونات التطبيق مولدة بأداة `tauri icon` من
  شعار المشروع `src/assets/logo.svg` (منها `icon.ico` لـWindows).
- `src-tauri/.gitignore` — استبعاد `target/` والمخططات المولدة.
- `docs/tauri-setup-report.md` — هذا التقرير.

معدلة:

- `package.json` — حزمة `@tauri-apps/cli` ‏2.13.1 وأوامر
  `tauri`/`tauri:dev`/`tauri:build`.
- `pnpm-lock.yaml` — قفل الحزمة الجديدة وتبعياتها.
- `vite.config.ts` — منفذ ثابت 5173 (`strictPort`) يطابق `devUrl`،
  و`clearScreen: false` لإظهار أخطاء Rust أثناء التطوير. لا تغيير في
  تقسيم الحزم أو إعدادات الاختبارات.
- `README.md` — حالة الغلاف وأوامر التشغيل/البناء ورابط التقرير.
- `docs/app-architecture.md` — قسم Tauri محدث من «جاهزية مقترحة» إلى
  الغلاف المنشأ فعليًا.

لم تُمس المكونات المشتركة ولا بنية المسارات ولا الهوية البصرية، ولم
تُنشأ شاشات تجارية أو قاعدة بيانات أو خدمات محلية.

## 3. إعدادات النافذة

- العنوان: «نظام إدارة الفواتير»، التسمية `main`.
- الحجم الابتدائي: 1280×800، متمركزة عند الفتح.
- الحد الأدنى: `minWidth: 1024` و`minHeight: 640` كما طُلب.
- قابلة لتغيير الحجم، بالزخارف الافتراضية للنظام.
- `productName`: ‏`Mini-ERP-Training`، الإصدار 0.1.0،
  `identifier`: ‏`com.minierptraining.app` (يُراجع قبل أي توزيع رسمي
  باسم نطاق فعلي إن وجد).
- العربية وRTL وخط Tajawal المحلي كما هي من الواجهة؛ فحص مخرجات
  `dist` أظهر الخطوط ملفات محلية ولا موارد خارجية تُحمَّل (الروابط
  الوحيدة في الكود سلاسل توثيقية ونطاقات XML، لا طلبات شبكة).

## 4. إعدادات الأمان

- CSP مقيدة في `tauri.conf.json`:
  `default-src 'self'`، وسكربتات من الذات فقط، وأنماط ذاتية مع
  `'unsafe-inline'` لأن Ant Design يحقن أنماطه داخل الصفحة، وصور
  وخطوط محلية، واتصال بالذات وقناة IPC فقط. لا مصادر خارجية.
- الصلاحيات: صفر. ملف القدرات للنافذة `main` بقائمة `permissions`
  فارغة؛ لا Plugins ولا أوامر، فلا سطح وصول إضافي من الواجهة إلى
  النظام. تُضاف أي صلاحية مستقبلًا عند حاجة فعلية وبأضيق نطاق.
- `frontendDist`: ‏`../dist`، و`devUrl`: ‏`http://localhost:5173` مع
  `beforeDevCommand: pnpm dev` و`beforeBuildCommand: pnpm build`.
- حزم Windows: NSIS وMSI. تثبيت WebView2 بوضع
  `downloadBootstrapper`: المثبت ينزّل مكوّن WebView2 وقت التثبيت إن
  لم يكن موجودًا (وهو موجود افتراضيًا في Windows 11 ومعظم Windows 10
  المحدثة)؛ تشغيل التطبيق نفسه لا يحتاج إنترنت إطلاقًا. إن لزم تثبيت
  دون إنترنت كليًا لاحقًا، يُبدَّل الوضع إلى `offlineInstaller` مقابل
  مثبت أكبر بكثير.

## 5. أوامر التشغيل والبناء

```bash
pnpm install        # مرة واحدة بعد السحب (حزمة CLI جديدة)
pnpm tauri:dev      # تشغيل التطبيق المكتبي للتطوير (Vite + نافذة Tauri)
pnpm tauri:build    # بناء نسخة الإنتاج ومثبتات Windows NSIS/MSI
pnpm exec tauri info  # فحص البيئة والإعدادات
```

مخرجات بناء Windows المتوقعة:
`src-tauri/target/release/mini-erp-training.exe` والمثبتات في
`src-tauri/target/release/bundle/nsis/` و`.../bundle/msi/`.

## 6. نتائج الاختبارات

- `pnpm test:run`: ناجح — 16 ملفًا، 50 اختبارًا ناجحًا، لا فشل (أعيد بعد كل التغييرات).
- `pnpm exec tsc -b`: ناجح بلا أخطاء.
- `pnpm build`: ناجح؛ الصفحات منفصلة بتحميل كسول كما في خط الأساس
  (`FoundationHome` ‏0.55kB، `vendor` ‏95.61kB،
  `antd-vendor` ‏358.01kB) — لا تراجع.
- `pnpm build-storybook`: ناجح.
- `pnpm exec tauri info`: الإعدادات مقروءة صحيحة (frontendDist وdevUrl
  وCSP وReact/Vite وCLI ‏2.13.1 وcrate ‏2.13.1).
- بناء Tauri على Linux: ناجح فعليًا: `pnpm exec tauri build --no-bundle --debug` أكمل تجميع Rust وبنى التطبيق في `src-tauri/target/debug/mini-erp-training`، وشُغّل الثنائي تحت Xvfb فبقي يعمل 20 ثانية دون انهيار (تحذيرا libEGL/DRI3 فقط من بيئة العرض الافتراضية)، دون فحص بصري.
- فحص هدف Windows ‏(`cargo check --target x86_64-pc-windows-msvc` من
  Linux): توقف في خطوة موارد Windows (`tauri-winres`) لغياب أداة
  `llvm-rc` في بيئة Linux، قبل اكتمال الفحص؛ ليس خطأ في كود المشروع،
  ولا يُعد بناء Windows ناجحًا.
- بناء Windows الفعلي: لم يُنفذ؛ بيئة التنفيذ Linux ولا توجد أدوات
  MSVC/Windows SDK فيها.

## 7. ما تُحقق منه فعليًا على Windows وما لم يتم

لم يُتحقق من أي شيء على Windows فعليًا في هذه المهمة، ولا يُدّعى
غير ذلك. المتحقق منه: إعدادات الغلاف مقروءة بأداة Tauri الرسمية،
وتبعيات Rust محلولة ومقفلة، والواجهة مبنية ومختبرة،وتطبيق Tauri نفسه بُني وشُغّل على Linux كما في قسم الاختبارات.

المطلوب على جهاز Windows لصاحب المشروع، بالترتيب:

1. تثبيت المتطلبات مرة واحدة:
   - Rust عبر rustup ‏(https://rustup.rs) بالهدف الافتراضي
     `x86_64-pc-windows-msvc`.
   - Microsoft C++ Build Tools ‏(Visual Studio Build Tools مع
     «Desktop development with C++» وWindows SDK).
   - WebView2 Runtime إن لم يكن موجودًا (مدمج في Windows 11).
   - Node وpnpm الموجودان أصلًا لتشغيل المشروع.
2. `git pull` ثم `pnpm install`.
3. `pnpm exec tauri info` والتأكد أن كل بنود البيئة خضراء.
4. `pnpm tauri:dev`: تفتح نافذة «نظام إدارة الفواتير» بالهيكل
   العربي RTL، جرّب تصغيرها حتى يقف عند 1024×640، والتنقل بين
   الصفحات، وطي القائمة الجانبية.
5. افصل الإنترنت وأعد التشغيل: يجب أن يعمل التطبيق كاملًا دون شبكة.
6. `pnpm tauri:build`: ينتج `.exe` ومثبتَي NSIS وMSI؛ ثبّت أحدهما
   وشغّل النسخة المثبتة وتحقق من الأيقونة والعنوان وعدم ظهور نافذة
   طرفية.
7. أبلغ بأي خطأ يظهر حرفيًا ليُعالج قبل بناء الشاشات.

## 8. المتطلبات المتبقية قبل بناء الشاشات

- إتمام فحص Windows أعلاه (تشغيل وبناء وتثبيت) على جهاز صاحب
  المشروع؛ هو البند الوحيد الحاجب فعليًا.
- مراجعة `identifier` ‏(`com.minierptraining.app`) واسم المنتج
  وإصداره قبل أي توزيع خارج التدريب.
- قرار وضع WebView2 عند التثبيت إن كان التثبيت دون إنترنت مطلوبًا.
- لا متطلبات أخرى: الأساس (مكونات، مسارات، هيكل، غلاف) جاهز لبناء
  الشاشات التجارية فوقه، وتُضاف أوامر Tauri وصلاحياتها وخدمة البيانات
  المحلية عند مرحلتها بحاجة فعلية فقط.
