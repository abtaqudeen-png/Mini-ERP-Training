// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

// مزوّد إعدادات Ant Design ولغة النظام العربية
import { ConfigProvider } from 'antd'
import { appLocale } from '../../src/app/locale'

// مكونات تظهر فيها نصوص Ant Design الافتراضية
import AppDatePicker from '../../src/components/forms/AppDatePicker'
import AppTable from '../../src/components/data-display/AppTable'
import type { AppTableColumns } from '../../src/components/data-display/AppTable'

interface InvoiceRow {
  id: number
  number: string
}

const columns: AppTableColumns<InvoiceRow> = [
  { title: 'رقم الفاتورة', dataIndex: 'number', key: 'number' },
]

const data: InvoiceRow[] = [{ id: 1, number: 'INV-001' }]

describe('اللغة العربية في Ant Design', () => {
  // التأكد من ظهور نصوص ترقيم الصفحات الافتراضية بالعربية لا بالإنجليزية
  it('يعرض نصوص ترقيم AppTable بالعربية', () => {
    render(
      <ConfigProvider direction="rtl" locale={appLocale}>
        <AppTable<InvoiceRow> columns={columns} dataSource={data} />
      </ConfigProvider>,
    )

    // نص مبدّل حجم الصفحة الافتراضي من لغة Ant Design العربية
    expect(screen.getByText(/\/ الصفحة/)).toBeInTheDocument()
    // وصف زر الصفحة التالية لقارئات الشاشة بالعربية
    expect(screen.getByLabelText('الصفحة التالية')).toBeInTheDocument()
  })

  // التأكد من ظهور أسماء أيام الأسبوع بالعربية في لوحة منتقي التاريخ
  it('يعرض أيام الأسبوع بالعربية في AppDatePicker', async () => {
    const user = userEvent.setup()

    render(
      <ConfigProvider direction="rtl" locale={appLocale}>
        <AppDatePicker />
      </ConfigProvider>,
    )

    await user.click(screen.getByPlaceholderText('اختر التاريخ'))

    expect(await screen.findByText('الأحد')).toBeInTheDocument()
    expect(screen.getByText('السبت')).toBeInTheDocument()
  })
})
