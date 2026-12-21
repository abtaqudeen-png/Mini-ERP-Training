// استيراد زر الاختيار الأحادي من Ant Design
import { Radio } from 'antd'
import type { RadioGroupProps, RadioProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppRadioProps = RadioProps
type AppRadioGroupProps = RadioGroupProps

// زر اختيار أحادي موحد، مثل اختيار طريقة الدفع
function AppRadio({
  children,
  ...props
}: AppRadioProps) {
  return (
    <Radio {...props}>
      {children}
    </Radio>
  )
}

// مجموعة خيارات أحادية، تُستخدم مع options أو مع عناصر AppRadio بداخلها
function AppRadioGroup({
  children,
  ...props
}: AppRadioGroupProps) {
  return (
    <Radio.Group {...props}>
      {children}
    </Radio.Group>
  )
}

// إتاحة المجموعة كخاصية فرعية على غرار Ant Design: AppRadio.Group
AppRadio.Group = AppRadioGroup

export default AppRadio
