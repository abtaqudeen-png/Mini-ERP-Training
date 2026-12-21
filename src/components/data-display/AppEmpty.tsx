// استيراد حالة الفراغ من Ant Design
import { Empty } from 'antd'
import type { EmptyProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppEmptyProps = EmptyProps

// حالة فراغ موحدة تظهر عند عدم وجود بيانات، ويمكن تمرير زر إجراء بداخلها
function AppEmpty({
  description = 'لا توجد بيانات',
  image = Empty.PRESENTED_IMAGE_SIMPLE,
  children,
  ...props
}: AppEmptyProps) {
  return (
    <Empty
      description={description}
      image={image}
      {...props}
    >
      {children}
    </Empty>
  )
}

export default AppEmpty
