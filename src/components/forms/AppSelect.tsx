
// استيراد القائمة المنسدلة من Ant Design
import { Select } from 'antd'
import type { SelectProps } from 'antd'

// اعتماد خصائص Ant Design لتسهيل التوسع مستقبلًا
type AppSelectProps = SelectProps

// قائمة منسدلة موحدة لجميع نماذج النظام
function AppSelect({
  size = 'middle',
  allowClear = true,
  ...props
}: AppSelectProps) {
  return (
    <Select
      size={size}
      allowClear={allowClear}
      {...props}
    />
  )
}

export default AppSelect
