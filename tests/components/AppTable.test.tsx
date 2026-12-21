// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك ونوع أعمدته
import AppTable from '../../src/components/data-display/AppTable'
import type { AppTableColumns } from '../../src/components/data-display/AppTable'

// نوع بيانات تجريبي يشبه صفوف الفواتير
interface InvoiceRow {
  id: number
  number: string
  customer: string
  total: number
}

const columns: AppTableColumns<InvoiceRow> = [
  { title: 'رقم الفاتورة', dataIndex: 'number', key: 'number' },
  { title: 'العميل', dataIndex: 'customer', key: 'customer' },
  {
    title: 'الإجمالي',
    dataIndex: 'total',
    key: 'total',
    sorter: (a, b) => a.total - b.total,
  },
]

const data: InvoiceRow[] = [
  { id: 1, number: 'INV-001', customer: 'أحمد محمد', total: 500 },
  { id: 2, number: 'INV-002', customer: 'محمد علي', total: 300 },
]

describe('AppTable', () => {
  // التأكد من عرض الأعمدة والصفوف
  it('يعرض الأعمدة والصفوف', () => {
    render(<AppTable<InvoiceRow> columns={columns} dataSource={data} />)

    expect(screen.getByRole('columnheader', { name: 'رقم الفاتورة' })).toBeInTheDocument()
    expect(screen.getByText('INV-001')).toBeInTheDocument()
    expect(screen.getByText('محمد علي')).toBeInTheDocument()
  })

  // التأكد من عرض إجمالي الترقيم بالعربية افتراضيًا
  it('يعرض إجمالي العناصر في الترقيم', () => {
    render(<AppTable<InvoiceRow> columns={columns} dataSource={data} />)

    expect(screen.getByText('الإجمالي: 2')).toBeInTheDocument()
  })

  // التأكد من رسالة الفراغ العربية عند عدم وجود بيانات
  it('يعرض رسالة الفراغ عند عدم وجود بيانات', () => {
    render(<AppTable<InvoiceRow> columns={columns} dataSource={[]} />)

    expect(screen.getByText('لا توجد بيانات')).toBeInTheDocument()
  })

  // التأكد من عمل الفرز عند النقر على عنوان العمود
  it('يفرز الصفوف عند النقر على عنوان عمود قابل للفرز', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <AppTable<InvoiceRow>
        columns={columns}
        dataSource={data}
        onChange={handleChange}
      />,
    )

    await user.click(screen.getByRole('columnheader', { name: /الإجمالي/ }))

    expect(handleChange).toHaveBeenCalled()
    const sorter = handleChange.mock.calls.at(-1)?.[2]
    expect(sorter?.field).toBe('total')
    expect(sorter?.order).toBe('ascend')
  })
})
