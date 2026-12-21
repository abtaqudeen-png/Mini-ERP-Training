// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppTable from './AppTable'
import type { AppTableColumns } from './AppTable'
import AppTag from './AppTag'

// نوع صف فاتورة تجريبي للعرض فقط
interface InvoiceRow {
  id: number
  number: string
  customer: string
  total: number
  status: 'paid' | 'pending' | 'cancelled'
}

// أعمدة الجدول مع فرز وفلاتر حالة
const columns: AppTableColumns<InvoiceRow> = [
  { title: 'رقم الفاتورة', dataIndex: 'number', key: 'number' },
  { title: 'العميل', dataIndex: 'customer', key: 'customer' },
  {
    title: 'الإجمالي',
    dataIndex: 'total',
    key: 'total',
    sorter: (a, b) => a.total - b.total,
    render: (total: number) => `${total.toLocaleString('ar-SA')} ر.س`,
  },
  {
    title: 'الحالة',
    dataIndex: 'status',
    key: 'status',
    filters: [
      { text: 'مدفوعة', value: 'paid' },
      { text: 'معلقة', value: 'pending' },
      { text: 'ملغاة', value: 'cancelled' },
    ],
    onFilter: (value, record) => record.status === value,
    render: (status: InvoiceRow['status']) => {
      if (status === 'paid') return <AppTag color="success">مدفوعة</AppTag>
      if (status === 'pending') return <AppTag color="warning">معلقة</AppTag>
      return <AppTag color="error">ملغاة</AppTag>
    },
  },
]

// بيانات عرض تجريبية
const data: InvoiceRow[] = [
  { id: 1, number: 'INV-001', customer: 'أحمد محمد', total: 1500, status: 'paid' },
  { id: 2, number: 'INV-002', customer: 'محمد علي', total: 2300, status: 'pending' },
  { id: 3, number: 'INV-003', customer: 'خالد عبدالله', total: 750, status: 'cancelled' },
  { id: 4, number: 'INV-004', customer: 'سارة خالد', total: 3200, status: 'paid' },
]

// إعدادات المكون داخل Storybook
const meta = {
  title: 'DataDisplay/AppTable',
  component: AppTable,
  tags: ['autodocs'],
} satisfies Meta<typeof AppTable>

export default meta

type Story = StoryObj<typeof meta>

// جدول فواتير مع ترقيم وفرز وفلاتر
export const Invoices: Story = {
  render: () => <AppTable<InvoiceRow> columns={columns} dataSource={data} />,
}

// جدول فارغ يعرض رسالة الفراغ العربية
export const Empty: Story = {
  render: () => <AppTable<InvoiceRow> columns={columns} dataSource={[]} />,
}

// جدول بحالة تحميل
export const Loading: Story = {
  render: () => (
    <AppTable<InvoiceRow> columns={columns} dataSource={data} loading />
  ),
}
