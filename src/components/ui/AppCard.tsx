// استيراد البطاقة من Ant Design
import { Card } from 'antd'
import type { CardProps } from 'antd'

// اعتماد خصائص البطاقة الأصلية لتسهيل التوسع
type AppCardProps = CardProps

// بطاقة موحدة لجميع واجهات النظام
function AppCard({
  children,
  ...props
}: AppCardProps) {
  return (
    <Card
      {...props}
    >
      {children}
    </Card>
  )
}

export default AppCard