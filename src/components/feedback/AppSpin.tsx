// استيراد مؤشر التحميل من Ant Design
import { Spin } from 'antd'
import type { SpinProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppSpinProps = SpinProps

// مؤشر تحميل موحد، يعمل وحده أو يغلّف محتوى أثناء تحميله
function AppSpin({
  size = 'medium',
  children,
  ...props
}: AppSpinProps) {
  return (
    <Spin
      size={size}
      {...props}
    >
      {children}
    </Spin>
  )
}

export default AppSpin
