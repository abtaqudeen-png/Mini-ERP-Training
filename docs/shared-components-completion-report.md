# تقرير إكمال مكتبة المكونات المشتركة — نظام إدارة الفواتير

تاريخ الإكمال: 2026-12-22
المرحلة: استكمال وإنهاء مكتبة المكونات المشتركة (Shared UI Components) فقط،
ثم مهمة متابعة لتفعيل اللغة العربية في Ant Design وإعادة كتابة هذا التقرير
مع الاقتراحات. دون بناء أي شاشة نظام أو وظيفة تجارية.

## أ. ملخص الإنجاز

اكتملت مكتبة المكونات المشتركة الأساسية اللازمة لبناء شاشات نظام إدارة
الفواتير: 14 مكوّنًا (4 قائمة سابقًا + 10 جديدة)، كلها طبقة موحدة خفيفة
باسم `App` فوق مكونات Ant Design 6 الأصلية، بخصائصها الرسمية كاملة،
واتجاه RTL عربي، والهوية الزرقاء الاحترافية وخط Tajawal القائمين في
المشروع.

لكل مكوّن جديد: ملف TSX في مجلده المناسب، تعليقات عربية في الأجزاء
المهمة، خصائص افتراضية عند الحاجة فقط، اختبارات سلوك حقيقية بـ Vitest
وReact Testing Library، قصة Storybook، وتوثيق في `docs/ui-components.md`.

قبل البدء فُحصت بنية المشروع وقُرئت المكونات الأربعة و`vite.config.ts`
و`package.json` وإعدادات Storybook و`tests/setup.ts` وملفا التوثيق،
وتحقق خط الأساس فعليًا: 11 اختبارًا ناجحًا، وTypeScript ناجح، وبناء
الإنتاج ناجح، مطابقًا لوصف المهمة دون أي فرق. ورُفعت المرحلة في الالتزام
`99af1ac`.

### مهمة المتابعة: تفعيل اللغة العربية

فُعّلت لغة Ant Design العربية الرسمية `arEG` (من `antd/locale/ar_EG`) حتى
تظهر نصوص Ant Design الافتراضية بالعربية بدل الإنجليزية: ترقيم الصفحات
(حجم الصفحة، الذهاب إلى، الصفحة التالية/السابقة)، رسائل الفراغ، منتقي
التاريخ (أسماء الأشهر وأيام الأسبوع ونصوصه الإرشادية)، وغيرها.

- عُرّفت اللغة مرة واحدة في ملف جديد `src/app/locale.ts` باسم `appLocale`،
  على نمط ملف الهوية `src/app/theme.ts`، فلا تتكرر في أكثر من موضع.
- مُرّرت إلى `ConfigProvider` في موضعي تركيبه الوحيدين في المشروع:
  التطبيق `src/main.tsx`، ومعاينة Storybook في `.storybook/preview.tsx`،
  مع بقاء `direction="rtl"` والهوية الزرقاء وخط Tajawal كما هي.
- لم تُغيَّر إعدادات الاختبارات؛ أُضيف ملف اختبار جديد
  `tests/components/AppLocale.test.tsx` باختبارَي سلوك حقيقيين يثبتان ظهور
  نص الترقيم العربي «/ الصفحة» ووصف «الصفحة التالية» في `AppTable`،
  وأسماء أيام الأسبوع بالعربية («الأحد»…«السبت») في لوحة `AppDatePicker`،
  عند تمرير `appLocale` كما يفعل التطبيق.
- لم تُضف أي مكتبة جديدة: `arEG` جزء من حزمة Ant Design نفسها، وأسماء
  الأشهر وأيام الأسبوع العربية تأتي داخلها، فلم يلزم استيراد
  `dayjs/locale/ar` ولا إضافة اعتماد مباشر على `dayjs` (يبقى تبعية
  Ant Design الداخلية لقيم `AppDatePicker`).
- أُعيدت الفحوصات الأربعة كلها بعد التغيير ونجحت (القسم ز)، وأُعيدت كتابة
  هذا التقرير ليعكس المهمة ويضمّن الاقتراحات في القسمين ط و ي.

لم تُضف أي مكتبة جديدة في المرحلتين، ولم تُغيَّر إعدادات المشروع، ولم
تُنقل المكونات الأربعة القائمة أو تُعدَّل.

## ب. قائمة جميع المكونات

| المكوّن | المسار | الوظيفة | الخصائص/الميزات المهمة | الحالة |
|---|---|---|---|---|
| AppButton | `src/components/ui/AppButton.tsx` | زر موحد | حجم `middle` و`htmlType=button` افتراضيًا، خصائص Ant Design كاملة | قائم سابقًا |
| AppCard | `src/components/ui/AppCard.tsx` | بطاقة عرض محتوى | خصائص Ant Design كاملة | قائم سابقًا |
| AppInput | `src/components/forms/AppInput.tsx` | حقل إدخال نصي | حجم `middle` افتراضيًا | قائم سابقًا |
| AppSelect | `src/components/forms/AppSelect.tsx` | قائمة منسدلة | حجم `middle` ومسح الاختيار افتراضيًا | قائم سابقًا |
| AppDatePicker | `src/components/forms/AppDatePicker.tsx` | اختيار تاريخ (إصدار/استحقاق) | حجم `middle`، مسح افتراضي، صيغة `YYYY-MM-DD`، نص «اختر التاريخ»، قيمة Dayjs، أسماء أشهر وأيام عربية من لغة `arEG` | جديد |
| AppTextArea | `src/components/forms/AppTextArea.tsx` | ملاحظات متعددة الأسطر | تمدد تلقائي 3–6 أسطر، دعم `maxLength` و`showCount` | جديد |
| AppCheckbox | `src/components/forms/AppCheckbox.tsx` | خيار مستقل (ضريبة/تفعيل) | `checked` و`defaultChecked` و`disabled` و`onChange` | جديد |
| AppRadio | `src/components/forms/AppRadio.tsx` | اختيار أحادي (طريقة دفع) | `AppRadio` منفرد و`AppRadio.Group` بـ `options` أو عناصر بداخلها | جديد |
| AppTable | `src/components/data-display/AppTable.tsx` | جدول بيانات (فواتير/عملاء/منتجات) | TypeScript Generics، ترقيم وفرز وفلاتر Ant Design، مفتاح صف `id`، إجمالي ترقيم بالعربية، رسالة فراغ عربية، نصوص ترقيم افتراضية عربية من `arEG`، تمرير أفقي عند الضيق، نوع `AppTableColumns` مصدَّر | جديد |
| AppTag | `src/components/data-display/AppTag.tsx` | وسم حالة (مدفوعة/معلقة/ملغاة) | `color` و`closable` و`onClose` | جديد |
| AppEmpty | `src/components/data-display/AppEmpty.tsx` | حالة عدم وجود بيانات | وصف «لا توجد بيانات» وصورة بسيطة افتراضيًا، زر إجراء اختياري بداخلها | جديد |
| AppModal | `src/components/feedback/AppModal.tsx` | نافذة تأكيد/نموذج سريع | توسيط، تدمير المحتوى عند الإخفاء، أزرار «تأكيد» و«إلغاء» | جديد |
| AppAlert | `src/components/feedback/AppAlert.tsx` | تنبيه داخل الصفحة | نوع `info` وأيقونة افتراضيًا، `message` و`description` و`closable` | جديد |
| AppSpin | `src/components/feedback/AppSpin.tsx` | مؤشر تحميل | حجم `medium` افتراضيًا، يعمل منفردًا أو مغلِّفًا لمحتوى مع `description` | جديد |

إضافة إلى المكونات: `src/app/locale.ts` يعرّف لغة النظام العربية
`appLocale` (`arEG`) الممرَّرة إلى `ConfigProvider` في التطبيق وStorybook.

## ج. الاختبارات

أُضيفت 35 اختبارًا في مرحلة المكونات واختباران في مهمة اللغة العربية،
فأصبح المجموع 48 اختبارًا في 15 ملفًا. الاختبارات تتحقق من سلوك حقيقي:
العرض، الافتراضيات، التفاعل، التعطيل، تمرير الأحداث والخصائص إلى
Ant Design، ونصوص اللغة العربية الافتراضية، لا من الشكل فقط.

| ملف الاختبار | العدد | الحالات المختبرة | النتيجة الفعلية |
|---|---|---|---|
| `tests/components/AppButton.test.tsx` | 3 | العرض، النقر، التعطيل | ناجح |
| `tests/components/AppCard.test.tsx` | 2 | العنوان، المحتوى | ناجح |
| `tests/components/AppInput.test.tsx` | 2 | العرض، الكتابة | ناجح |
| `tests/components/AppSelect.test.tsx` | 4 | العرض، الخيارات، الاختيار وonChange، التعطيل | ناجح |
| `tests/components/AppDatePicker.test.tsx` | 3 | النص الافتراضي، إدخال تاريخ واستدعاء onChange بقيمة Dayjs صحيحة، التعطيل | ناجح |
| `tests/components/AppTextArea.test.tsx` | 4 | العرض، نص متعدد الأسطر، maxLength وعدّاد الأحرف، التعطيل | ناجح |
| `tests/components/AppCheckbox.test.tsx` | 4 | العرض، التبديل وonChange، defaultChecked، التعطيل | ناجح |
| `tests/components/AppRadio.test.tsx` | 4 | خيارات المجموعة، اختيار أحادي وonChange، عناصر AppRadio داخل المجموعة، تعطيل المجموعة | ناجح |
| `tests/components/AppTable.test.tsx` | 4 | الأعمدة والصفوف، إجمالي الترقيم بالعربية، رسالة الفراغ، الفرز بالنقر على العمود واستدعاء onChange | ناجح |
| `tests/components/AppTag.test.tsx` | 3 | النص، تمرير اللون، onClose | ناجح |
| `tests/components/AppEmpty.test.tsx` | 2 | الوصف الافتراضي، وصف مخصص مع زر إجراء | ناجح |
| `tests/components/AppModal.test.tsx` | 4 | العنوان والمحتوى والأزرار العربية، الإخفاء عند الإغلاق، onOk، onCancel | ناجح |
| `tests/components/AppAlert.test.tsx` | 4 | الرسالة والوصف، تمرير النوع، الأيقونة الافتراضية، onClose | ناجح |
| `tests/components/AppSpin.test.tsx` | 3 | ظهور المؤشر، الوصف والمحتوى المغلَّف، إيقاف spinning | ناجح |
| `tests/components/AppLocale.test.tsx` | 2 | نصوص ترقيم AppTable بالعربية («/ الصفحة» و«الصفحة التالية»)، أيام الأسبوع بالعربية في لوحة AppDatePicker | ناجح |

ملحوظة تنفيذية: اختبارا AppTable استخدما دور `columnheader` بدل النص
المجرد، لأن Ant Design يرسم صف قياس مكررًا لعناوين الأعمدة؛ هذا إصلاح
لاستعلام الاختبار لا للمكوّن.

## د. Storybook

أُضيفت 10 ملفات قصص بجانب مكوناتها، على نمط قصة AppSelect القائمة،
وكلها بهوية المشروع واتجاه RTL ولغة `arEG` العربية من إعدادات المعاينة
في `.storybook/preview.tsx` بعد مهمة اللغة العربية:

- `Forms/AppDatePicker`: Default وDisabled.
- `Forms/AppTextArea`: Default وWithCount وDisabled.
- `Forms/AppCheckbox`: Default وChecked وDisabled وMultipleOptions.
- `Forms/AppRadio`: Default وPaymentMethods وVerticalGroup وDisabled.
- `DataDisplay/AppTable`: Invoices (ترقيم وفرز وفلاتر حالة ووسوم حالة)
  وEmpty وLoading.
- `DataDisplay/AppTag`: Default وInvoiceStatuses وClosable.
- `DataDisplay/AppEmpty`: Default وWithAction.
- `Feedback/AppModal`: ConfirmDelete تفاعلية تُفتح بزر وتُغلق بالتأكيد أو الإلغاء.
- `Feedback/AppAlert`: Default وAllTypes وClosable.
- `Feedback/AppSpin`: Default وWithContent وSizes.

بناء Storybook ناجح بعد مهمة اللغة العربية أيضًا، وتحققت فعليًا من ظهور
عناوين القصص الجديدة الأحد عشر (العشرة الجديدة مع AppSelect) في فهرس
البناء `storybook-static/index.json` في مرحلة المكونات.

## هـ. التوثيق

- `docs/ui-components.md` (محدَّث في المرحلتين): أُضيف قسم لكل مكوّن من
  العشرة الجديدة يشمل وظيفته ومساره وخصائصه الافتراضية ومسار قصته،
  وحُدّث قسم الاختبارات ليغطي المكونات الأربعة عشر وأمر تشغيلها، ثم
  أُضيف في مهمة اللغة العربية قسم «اللغة والاتجاه» يشرح تعريف `appLocale`
  في `src/app/locale.ts` وتمريره إلى `ConfigProvider` في التطبيق
  وStorybook، وبند اختبار `AppLocale` في قسم الاختبارات. بقي محتوى
  المكونات الأربعة القائمة وقواعد التطوير كما هو.
- `docs/shared-components-completion-report.md`: هذا التقرير، أُنشئ في
  مرحلة المكونات وأُعيدت كتابته في مهمة اللغة العربية ليعكسها ويضمّن
  الاقتراحات.
- `docs/performance.md`: لم يُعدَّل؛ قرارات الأداء الحالية فيه ما زالت
  سارية ولم تستدعِ المرحلتان تغييرها.

## و. الأداء والمعمارية

قرارات منفذة:
- طبقة `App` خفيفة فقط: كل مكوّن يمرر خصائص Ant Design الأصلية بأنواعها
  الرسمية، مع افتراضيات قليلة مدروسة (أحجام، نصوص عربية، مسح، توسيط).
  لا إعادة بناء لأي وظيفة يوفرها Ant Design.
- `AppTable` يستخدم Ant Design Table بـ Generics، والترقيم والفرز
  والفلاتر من خصائصه الأصلية، ومفتاح الصف الافتراضي `id` قابل للتغيير
  من الشاشة.
- `AppRadio.Group` متاحة كخاصية فرعية على غرار Ant Design، حتى لا تحتاج
  الشاشات استيرادًا إضافيًا.
- لغة النظام مصدر واحد: `appLocale` في `src/app/locale.ts` على نمط
  `appTheme` في `src/app/theme.ts`، ويُمرَّر إلى `ConfigProvider` في
  التطبيق وStorybook فقط، فترث كل شاشة وقصة جديدة العربية وRTL تلقائيًا.
- لا مكتبات جديدة إطلاقًا؛ `arEG` من حزمة Ant Design نفسها، و`dayjs`
  يأتي تبعيةً لـ Ant Design نفسه لقيم AppDatePicker، ولم يُضف اعتماد
  مباشر عليه في `package.json`، ولم يلزم استيراد `dayjs/locale/ar` لأن
  أسماء الأشهر وأيام الأسبوع العربية داخل لغة Ant Design نفسها.
- لا اعتماد على الإنترنت ولا Browser APIs جديدة؛ كل شيء يعمل محليًا بما
  يناسب بيئة Tauri المكتبية.
- تقسيم الحزم الحالي في `vite.config.ts` لم يُمسّ. المكونات الجديدة غير
  مستوردة بعد في شاشات التطبيق، وستدخل الحزمة عند استخدامها في الشاشات
  مع Lazy Loading للصفحات كما هو مخطط في `docs/performance.md`. أثر
  مهمة اللغة العربية على حزمة الإنتاج صغير ومقاس: antd-vendor من
  332.20 kB إلى 339.59 kB (gzip من 110.16 kB إلى 112.85 kB)، وهو حجم
  نصوص اللغة العربية نفسها، وعدد الوحدات من 1486 إلى 1496.

ما لم يُنفذ ولماذا:
- AG Grid: غير مضاف الآن لعدم وجود حاجة فعلية؛ واجهة `AppTable` تسمح
  باستبدال التنفيذ الداخلي به لاحقًا عند جداول ضخمة دون تغيير الشاشات.
- Virtual Scrolling يدوي: غير منفذ؛ ترقيم Ant Design يكفي لأحجام بيانات
  نظام فواتير مكتبي، والتمرير الافتراضي متاح من Ant Design عند الحاجة.
- مكونات إضافية (مثل AppDrawer أو AppTabs أو AppPagination منفصلة):
  خارج نطاق المهمة، وتُضاف عند حاجة شاشة فعلية لها.
- حذف قصص قالب Storybook الافتراضية في `src/stories`: لم يُنفذ، بانتظار
  موافقة صاحب المشروع (القسم ط).
- شاشات الفواتير والعملاء والمنتجات والوظائف التجارية: خارج النطاق صراحة.
- تحسينات أداء نظرية: لم تُنفذ لعدم استدعاء طبيعة المكونات لها.

## ز. نتائج الفحوصات النهائية

شُغّلت الأوامر الأربعة فعليًا بعد اكتمال مهمة اللغة العربية، بهذا الترتيب:

| الأمر | الحالة | ملخص النتيجة الفعلية |
|---|---|---|
| `pnpm test:run` | ناجح | 15 ملف اختبار ناجحًا، 48 اختبارًا ناجحًا، 0 فشل |
| `pnpm exec tsc -b` | ناجح | خروج 0، لا أخطاء TypeScript |
| `pnpm build` | ناجح | بناء إنتاج Vite ناجح، 1496 وحدة، antd-vendor ‏339.59 kB (gzip ‏112.85 kB) |
| `pnpm build-storybook` | ناجح | اكتمل بناء Storybook بنجاح إلى `storybook-static`، مع تحذيرات دورات استيراد داخل ملفات التبعيات نفسها (antd وstorybook) لا تمنع البناء |

بيئة الفحص: لينكس مع Node 24 وpnpm 10 مثبّت محليًا في مساحة العمل،
والاعتماديات مثبّتة من `pnpm-lock.yaml` دون تعديله. لم يُفحص تشغيل Tauri
أو Windows في هذه البيئة، فلا ادعاء بذلك؛ المكونات واجهة ويب قياسية
لا تستخدم أي واجهة خاصة بنظام تشغيل.

## ح. الملفات المعدلة والجديدة

### مهمة اللغة العربية وإعادة كتابة التقرير

جديد (2):
- `src/app/locale.ts`
- `tests/components/AppLocale.test.tsx`

معدَّل (4):
- `src/main.tsx` (تمرير `locale={appLocale}` إلى ConfigProvider)
- `.storybook/preview.tsx` (تمرير `locale={appLocale}` إلى ConfigProvider)
- `docs/ui-components.md` (قسم اللغة والاتجاه وبند اختبار AppLocale)
- `docs/shared-components-completion-report.md` (أُعيدت كتابته)

### مرحلة المكونات المشتركة (الالتزام `99af1ac`)

معدَّل (1):
- `docs/ui-components.md`

جديد — مكونات (10):
- `src/components/forms/AppDatePicker.tsx`
- `src/components/forms/AppTextArea.tsx`
- `src/components/forms/AppCheckbox.tsx`
- `src/components/forms/AppRadio.tsx`
- `src/components/data-display/AppTable.tsx`
- `src/components/data-display/AppTag.tsx`
- `src/components/data-display/AppEmpty.tsx`
- `src/components/feedback/AppModal.tsx`
- `src/components/feedback/AppAlert.tsx`
- `src/components/feedback/AppSpin.tsx`

جديد — قصص Storybook (10):
- `src/components/forms/AppDatePicker.stories.tsx`
- `src/components/forms/AppTextArea.stories.tsx`
- `src/components/forms/AppCheckbox.stories.tsx`
- `src/components/forms/AppRadio.stories.tsx`
- `src/components/data-display/AppTable.stories.tsx`
- `src/components/data-display/AppTag.stories.tsx`
- `src/components/data-display/AppEmpty.stories.tsx`
- `src/components/feedback/AppModal.stories.tsx`
- `src/components/feedback/AppAlert.stories.tsx`
- `src/components/feedback/AppSpin.stories.tsx`

جديد — اختبارات (10):
- `tests/components/AppDatePicker.test.tsx`
- `tests/components/AppTextArea.test.tsx`
- `tests/components/AppCheckbox.test.tsx`
- `tests/components/AppRadio.test.tsx`
- `tests/components/AppTable.test.tsx`
- `tests/components/AppTag.test.tsx`
- `tests/components/AppEmpty.test.tsx`
- `tests/components/AppModal.test.tsx`
- `tests/components/AppAlert.test.tsx`
- `tests/components/AppSpin.test.tsx`

جديد — توثيق (1):
- `docs/shared-components-completion-report.md`

لم تُعدَّل المكونات الأربعة القائمة ولا `package.json` ولا `pnpm-lock.yaml`
ولا إعدادات Vite أو الاختبارات في أي من المرحلتين.

## ط. الملاحظات والمخاطر والاقتراحات

ملاحظات ومخاطر:
- قيمة `AppDatePicker` من نوع Dayjs كما في Ant Design؛ عند ربطه بقاعدة
  البيانات لاحقًا يجب تحويلها إلى نص ISO عند حدود التخزين، لا تخزين
  كائن Dayjs نفسه.
- مفتاح صف `AppTable` الافتراضي `id` يفترض أن سجلات الشاشات تحمل حقل
  `id`؛ أي قائمة بلا `id` يجب أن تمرر `rowKey` صراحة حتى لا تظهر
  تحذيرات مفاتيح React.
- تحذيرات دورات الاستيراد في بناء Storybook مصدرها ملفات التبعيات
  (antd وstorybook) ولا تمنع البناء؛ تُراقب عند ترقية الإصدارات.
- فحص Tauri وWindows الفعلي لم يتم في بيئة هذه المرحلة (لينكس)؛ يُنصح
  بتشغيل التطبيق مكتبيًا مرة واحدة على جهاز التطوير قبل مرحلة الشاشات.

الاقتراحات وحالتها:
1. تفعيل Locale عربي (`arEG`) في `ConfigProvider` حتى لا تظهر نصوص
   ترقيم إنجليزية: **تم** في مهمة المتابعة هذه، في التطبيق وStorybook،
   ومثبّت باختبارَي `AppLocale`.
2. تشغيل التطبيق مكتبيًا مرة على جهاز صاحب المشروع (Windows/Tauri) قبل
   مرحلة الشاشات: **متبقٍّ**، لا يمكن تنفيذه من بيئة لينكس هذه.
3. حذف قصص قالب Storybook الافتراضية في `src/stories`
   (Button وHeader وPage وConfigure) إن أراد صاحب المشروع تنظيفها:
   **اختياري ومتبقٍّ**، تُركت كما هي بانتظار موافقته.
4. المرحلة التالية المقترحة: هيكل تنقل ومسارات بـ Lazy Loading ثم شاشة
   عملاء صغيرة كاملة ببيانات محلية مؤقتة لاختبار المكتبة فعليًا قبل شاشة
   الفاتورة: **اقتراح** في القسم ي، لا يبدأ دون موافقة.

## ي. توصية المرحلة التالية

الخطوة المنطقية التالية: بناء هيكل التطبيق والتنقل (Layout وقائمة جانبية
ومسارات صفحات بـ Lazy Loading) ثم أول شاشة حقيقية صغيرة كاملة، مثل قائمة
العملاء مع إضافة وتعديل وحذف ببيانات محلية مؤقتة، باستخدام المكونات
الأربعة عشر كما هي ولغة `arEG` المفعّلة الآن. بذلك تُختبر المكتبة في
استخدام فعلي قبل شاشة الفاتورة الأكبر، ويُحسم معها ربط البيانات المحلية.
وقبلها يُستحسن تشغيل التطبيق مكتبيًا مرة على جهاز التطوير (Windows/Tauri)
وحسم حذف قصص قالب Storybook الافتراضية إن أراد صاحب المشروع.
