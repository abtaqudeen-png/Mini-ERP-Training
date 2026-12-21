// استيراد الجدول من Ant Design
import { Table } from 'antd'
import type { TableColumnsType, TableProps } from 'antd'

// خصائص الجدول الأصلية مع نوع بيانات الصفوف
type AppTableProps<RecordType extends object> = TableProps<RecordType>

// نوع أعمدة الجدول، يُصدَّر لتسهيل تعريف الأعمدة في الشاشات
export type AppTableColumns<RecordType extends object> =
  TableColumnsType<RecordType>

// جدول موحد لعرض البيانات، مثل قوائم الفواتير والعملاء والمنتجات
// يدعم الترقيم والفرز والفلاتر بخصائص Ant Design الأصلية
// عند الحاجة إلى جداول ضخمة جدًا يمكن استبدال التنفيذ الداخلي بـ AG Grid
// دون تغيير واجهة الاستخدام في الشاشات
function AppTable<RecordType extends object>({
  size = 'middle',
  rowKey = 'id',
  pagination = {
    pageSize: 10,
    showSizeChanger: true,
    showTotal: (total) => `الإجمالي: ${total}`,
  },
  locale = { emptyText: 'لا توجد بيانات' },
  scroll = { x: 'max-content' },
  ...props
}: AppTableProps<RecordType>) {
  return (
    <Table<RecordType>
      size={size}
      rowKey={rowKey}
      pagination={pagination}
      locale={locale}
      scroll={scroll}
      {...props}
    />
  )
}

export default AppTable
