// استيراد الوسم من Ant Design
import { Tag } from 'antd'
import type { TagProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppTagProps = TagProps

// وسم موحد لعرض الحالات، مثل مدفوعة أو معلقة أو ملغاة
function AppTag({
  children,
  ...props
}: AppTagProps) {
  return (
    <Tag {...props}>
      {children}
    </Tag>
  )
}

export default AppTag
