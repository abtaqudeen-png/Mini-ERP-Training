
# توثيق المكونات المشتركة

## الهدف

توحيد شكل وسلوك العناصر المستخدمة في واجهات نظام إدارة الفواتير،
وتسهيل صيانتها وتطويرها.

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

## الاختبارات

توجد اختبارات للمكونات المشتركة داخل:
`tests/components`

يجب اختبار المكونات قبل اعتمادها، وتشمل اختبارات AppSelect:
- ظهور القائمة المنسدلة.
- عرض الخيارات.
- اختيار عنصر واستدعاء onChange.
- تعطيل القائمة.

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
