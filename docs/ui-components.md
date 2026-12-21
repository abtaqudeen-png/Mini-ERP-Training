
# توثيق المكونات المشتركة

## الهدف

توحيد شكل وسلوك العناصر المستخدمة في واجهات نظام إدارة الفواتير،
وتسهيل صيانتها وتطويرها.

## اللغة والاتجاه

نصوص Ant Design الافتراضية (ترقيم الصفحات، رسائل الفراغ، منتقي التاريخ)
بالعربية عبر لغة `arEG` الرسمية، معرّفة مرة واحدة في `src/app/locale.ts`
(`appLocale`) وممرَّرة إلى `ConfigProvider` في التطبيق (`src/main.tsx`)
وفي Storybook (`.storybook/preview.tsx`)، مع اتجاه RTL والهوية الزرقاء
وخط Tajawal. أي شاشة أو قصة جديدة ترث العربية تلقائيًا دون إعداد إضافي.

## المكونات الحالية

### AppButton
زر موحد مبني على Ant Design.
الموقع: `src/components/ui/AppButton.tsx`

### AppInput
حقل إدخال موحد مبني على Ant Design.
الموقع: `src/components/forms/AppInput.tsx`

### AppSelect
قائمة منسدلة موحدة مبنية على Ant Design.
تُستخدم لاختيار عنصر من مجموعة خيارات، مثل اختيار العميل.
الموقع: `src/components/forms/AppSelect.tsx`

الخصائص الافتراضية:
- حجم القائمة: `middle`.
- السماح بمسح الاختيار: `true`.
- دعم خصائص Ant Design الأصلية.

قصة المكون في Storybook:
`src/components/forms/AppSelect.stories.tsx`

حالات العرض:
- Default
- WithCustomers
- WithSelectedValue
- Disabled

### AppCard
بطاقة موحدة لعرض المحتوى داخل الواجهات.
الموقع: `src/components/ui/AppCard.tsx`

### AppDatePicker
منتقي تاريخ موحد مبني على Ant Design، لتواريخ إصدار الفواتير واستحقاقها.
الموقع: `src/components/forms/AppDatePicker.tsx`

الخصائص الافتراضية:
- حجم الحقل: `middle`.
- السماح بمسح التاريخ: `true`.
- صيغة العرض: `YYYY-MM-DD`.
- النص الافتراضي: «اختر التاريخ».
- دعم خصائص Ant Design الأصلية، وقيمته من نوع Dayjs.

قصة المكون في Storybook:
`src/components/forms/AppDatePicker.stories.tsx`

### AppTextArea
حقل نص متعدد الأسطر موحد للملاحظات والوصف.
الموقع: `src/components/forms/AppTextArea.tsx`

الخصائص الافتراضية:
- التمدد التلقائي `autoSize` بين 3 و6 أسطر.
- دعم خصائص Ant Design الأصلية مثل `maxLength` و`showCount`.

قصة المكون في Storybook:
`src/components/forms/AppTextArea.stories.tsx`

### AppCheckbox
مربع اختيار موحد للخيارات المستقلة، مثل شمول الضريبة أو تفعيل العميل.
الموقع: `src/components/forms/AppCheckbox.tsx`

- دعم خصائص Ant Design الأصلية مثل `checked` و`defaultChecked` و`disabled` و`onChange`.

قصة المكون في Storybook:
`src/components/forms/AppCheckbox.stories.tsx`

### AppRadio
زر اختيار أحادي موحد، مثل اختيار طريقة الدفع.
الموقع: `src/components/forms/AppRadio.tsx`

- `AppRadio` للخيار المنفرد.
- `AppRadio.Group` لمجموعة الخيارات، وتقبل `options` أو عناصر `AppRadio` بداخلها.
- دعم خصائص Ant Design الأصلية.

قصة المكون في Storybook:
`src/components/forms/AppRadio.stories.tsx`

### AppTable
جدول موحد لعرض البيانات، مثل قوائم الفواتير والعملاء والمنتجات.
الموقع: `src/components/data-display/AppTable.tsx`

- مبني على Ant Design Table مع دعم TypeScript Generics لنوع صفوف البيانات.
- الترقيم والفرز والفلاتر بخصائص Ant Design الأصلية.
- الافتراضيات: حجم `middle`، مفتاح الصف `id`، ترقيم 10 صفوف مع تغيير الحجم وإجمالي بالعربية، رسالة فراغ «لا توجد بيانات»، تمرير أفقي عند ضيق العرض.
- لا يوجد Virtual Scrolling يدوي، ولا AG Grid حاليًا؛ التصميم قابل لاستبدال التنفيذ الداخلي بـ AG Grid عند الحاجة إلى جداول ضخمة دون تغيير واجهة الاستخدام.
- نوع الأعمدة المصدَّر: `AppTableColumns<RecordType>`.

قصة المكون في Storybook:
`src/components/data-display/AppTable.stories.tsx`

### AppTag
وسم موحد لعرض الحالات، مثل مدفوعة أو معلقة أو ملغاة.
الموقع: `src/components/data-display/AppTag.tsx`

- دعم خصائص Ant Design الأصلية مثل `color` و`closable` و`onClose`.

قصة المكون في Storybook:
`src/components/data-display/AppTag.stories.tsx`

### AppEmpty
حالة فراغ موحدة تظهر عند عدم وجود بيانات.
الموقع: `src/components/data-display/AppEmpty.tsx`

الخصائص الافتراضية:
- الوصف: «لا توجد بيانات».
- صورة بسيطة `PRESENTED_IMAGE_SIMPLE`.
- يمكن تمرير زر إجراء بداخلها، مثل «إنشاء فاتورة».

قصة المكون في Storybook:
`src/components/data-display/AppEmpty.stories.tsx`

### AppModal
نافذة منبثقة موحدة، مثل تأكيد الحذف أو نموذج إضافة سريع.
الموقع: `src/components/feedback/AppModal.tsx`

الخصائص الافتراضية:
- التوسيط في الشاشة: `centered`.
- تدمير المحتوى عند الإخفاء `destroyOnHidden` حتى لا تبقى حالة قديمة.
- زر التأكيد «تأكيد» وزر الإلغاء «إلغاء».
- دعم خصائص Ant Design الأصلية.

قصة المكون في Storybook:
`src/components/feedback/AppModal.stories.tsx`

### AppAlert
تنبيه موحد داخل الصفحة، مثل نجاح الحفظ أو خطأ في البيانات.
الموقع: `src/components/feedback/AppAlert.tsx`

الخصائص الافتراضية:
- النوع: `info`.
- إظهار الأيقونة: `true`.
- دعم خصائص Ant Design الأصلية مثل `message` و`description` و`closable`.

قصة المكون في Storybook:
`src/components/feedback/AppAlert.stories.tsx`

### AppSpin
مؤشر تحميل موحد، يعمل وحده أو يغلّف محتوى أثناء تحميله.
الموقع: `src/components/feedback/AppSpin.tsx`

الخصائص الافتراضية:
- الحجم: `medium`.
- دعم خصائص Ant Design الأصلية مثل `spinning` و`description`.

قصة المكون في Storybook:
`src/components/feedback/AppSpin.stories.tsx`

## الاختبارات

توجد اختبارات للمكونات المشتركة داخل:
`tests/components`

يجب اختبار المكونات قبل اعتمادها. لكل مكون مشترك ملف اختبار باسمه داخل
`tests/components` يغطي العرض والخصائص الافتراضية والتفاعل الأساسي
وحالات التعطيل وتمرير الأحداث والخصائص إلى Ant Design، ومنها:
- AppSelect: ظهور القائمة، عرض الخيارات، اختيار عنصر واستدعاء onChange، التعطيل.
- AppDatePicker: النص الافتراضي، إدخال تاريخ واستدعاء onChange، التعطيل.
- AppTextArea: الكتابة متعددة الأسطر، الحد الأقصى وعدّاد الأحرف، التعطيل.
- AppCheckbox وAppRadio: تبديل الحالة والاختيار الأحادي واستدعاء onChange، التعطيل.
- AppTable: عرض الصفوف، إجمالي الترقيم، رسالة الفراغ، الفرز بالنقر على العمود.
- AppTag وAppEmpty: عرض الحالة والفراغ، الإغلاق، زر الإجراء.
- AppModal: العنوان والأزرار العربية، onOk وonCancel، الإخفاء عند الإغلاق.
- AppAlert وAppSpin: الرسالة والنوع والأيقونة والإغلاق، مؤشر التحميل ووصفه وإيقافه.
- اللغة العربية (`AppLocale`): نصوص ترقيم AppTable بالعربية، وأيام الأسبوع
  بالعربية في لوحة AppDatePicker.

تشغيل الاختبارات: `pnpm test:run`

تُستخدم محاكاة ResizeObserver في:
`tests/setup.ts`
لتوفير التوافق مع المكونات التي تعتمد عليها أثناء الاختبار.

## قواعد التطوير

- استخدام المكونات المشتركة بدل تكرار العناصر.
- الحفاظ على الهوية البصرية للنظام.
- إضافة الخصائص عند وجود حاجة فعلية لها.
- كتابة تعليقات عربية في المواضع المهمة.
- اختبار المكونات قبل اعتمادها.
- توثيق المكونات وحالات استخدامها في Storybook.

## التقنيات

- React
- TypeScript
- Ant Design
- Vitest
- React Testing Library
- Storybook
