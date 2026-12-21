// استيراد حقل النص متعدد الأسطر من Ant Design
import { Input } from 'antd'
import type { TextAreaProps } from 'antd/es/input'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppTextAreaProps = TextAreaProps

// حقل ملاحظات موحد، يتمدد تلقائيًا بين ثلاثة وستة أسطر افتراضيًا
function AppTextArea({
  autoSize = { minRows: 3, maxRows: 6 },
  ...props
}: AppTextAreaProps) {
  return (
    <Input.TextArea
      autoSize={autoSize}
      {...props}
    />
  )
}

export default AppTextArea
