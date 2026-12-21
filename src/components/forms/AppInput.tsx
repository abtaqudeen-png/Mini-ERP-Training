// استيراد حقل الإدخال من Ant Design
import { Input } from 'antd'
import type { InputProps } from 'antd'

// اعتماد خصائص Ant Design لتسهيل التوسع مستقبلًا
type AppInputProps = InputProps

// حقل إدخال موحد لجميع نماذج النظام
function AppInput({
  size = 'middle',
  ...props
}: AppInputProps) {
  return (
    <Input
      size={size}
      {...props}
    />
  )
}

export default AppInput