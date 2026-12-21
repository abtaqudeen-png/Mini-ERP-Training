// استيراد مربع الاختيار من Ant Design
import { Checkbox } from 'antd'
import type { CheckboxProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppCheckboxProps = CheckboxProps

// مربع اختيار موحد، مثل تفعيل العميل أو شمول الضريبة
function AppCheckbox({
  children,
  ...props
}: AppCheckboxProps) {
  return (
    <Checkbox {...props}>
      {children}
    </Checkbox>
  )
}

export default AppCheckbox
