// اختبارات شاشة إدارة العملاء CUSTOMERS-001
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { describe, expect, it, vi } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import CustomersPage from '../../../src/features/customers/CustomersPage'
import { createMockCustomersService } from '../../../src/features/customers/mockCustomersService'
import type {
  Customer,
  CustomersService,
} from '../../../src/features/customers/mockCustomersService'

function seedCustomer(
  index: number,
  overrides: Partial<Customer> = {},
): Customer {
  const createdAt = new Date(2026, 0, index + 1)
  return {
    id: `customer-${index + 1}`,
    code: `CUS-${String(index + 1).padStart(3, '0')}`,
    name: `عميل رقم ${index + 1}`,
    type: index % 2 === 0 ? 'organization' : 'individual',
    phone: `05500000${String(index).padStart(2, '0')}`,
    email: `customer${index + 1}@example.com`,
    address: `الرياض — حي رقم ${index + 1}`,
    notes: index === 0 ? 'ملاحظة مهمة للعميل الأول' : '',
    createdAt,
    updatedAt: createdAt,
    ...overrides,
  }
}

function renderCustomers(service: CustomersService) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <CustomersPage service={service} />
    </ConfigProvider>,
  )
}

function renderWithSeed(count = 10) {
  const seed = Array.from({ length: count }, (_, index) =>
    seedCustomer(index, {
      name:
        index === 0
          ? 'مؤسسة النور التجارية'
          : index === 1
            ? 'أحمد الشمري'
            : `عميل رقم ${index + 1}`,
    }),
  )
  return renderCustomers(createMockCustomersService(seed, 0))
}

describe('شاشة إدارة العملاء CUSTOMERS-001', () => {
  it('تعرض حالة التحميل أثناء جلب العملاء', () => {
    const service: CustomersService = {
      listCustomers: () => new Promise<Customer[]>(() => {}),
      createCustomer: vi.fn(),
      updateCustomer: vi.fn(),
    }
    renderCustomers(service)

    expect(screen.getByRole('status')).toHaveTextContent(
      'جارٍ تحميل قائمة العملاء…',
    )
  })

  it('تعرض قائمة العملاء وتبحث بالاسم والهاتف وتفلتر بالنوع', async () => {
    const user = userEvent.setup()
    renderWithSeed()

    expect(
      await screen.findByText('إجمالي العملاء 10 عميلًا'),
    ).toBeInTheDocument()

    // البحث بالاسم
    await user.type(screen.getByLabelText('البحث عن عميل'), 'الشمري')
    expect(await screen.findByText('أحمد الشمري')).toBeInTheDocument()
    expect(screen.queryByText('مؤسسة النور التجارية')).not.toBeInTheDocument()

    // البحث برقم الهاتف
    await user.clear(screen.getByLabelText('البحث عن عميل'))
    await user.type(screen.getByLabelText('البحث عن عميل'), '0550000000')
    expect(await screen.findByText('مؤسسة النور التجارية')).toBeInTheDocument()
    expect(screen.queryByText('أحمد الشمري')).not.toBeInTheDocument()

    // مسح البحث ثم الفلترة بالمنشآت فقط
    await user.click(
      screen.getByRole('button', { name: 'مسح البحث والفلترة' }),
    )
    await user.click(screen.getByLabelText('نوع العميل'))
    const organizationOption = (await screen.findAllByText('منشأة')).find(
      (element) => element.closest('.ant-select-item-option'),
    )
    expect(organizationOption).toBeDefined()
    await user.click(organizationOption as HTMLElement)

    expect(await screen.findByText('مؤسسة النور التجارية')).toBeInTheDocument()
    expect(screen.queryByText('أحمد الشمري')).not.toBeInTheDocument()
  }, 20000)

  it('تفرز حسب تاريخ الإضافة وترقم الصفحات', async () => {
    const user = userEvent.setup()
    renderWithSeed(10)
    await screen.findByText('عميل رقم 10')

    // الافتراضي: الأحدث أولًا، و8 صفوف في الصفحة
    const rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('عميل رقم 10')
    expect(screen.queryByText('أحمد الشمري')).not.toBeInTheDocument()

    // الترقيم إلى الصفحة الثانية يعرض الباقي
    await user.click(screen.getByRole('button', { name: 'الصفحة التالية' }))
    expect(await screen.findByText('أحمد الشمري')).toBeInTheDocument()
    expect(screen.getByText('مؤسسة النور التجارية')).toBeInTheDocument()

    // الفرز التصاعدي بالتاريخ: الأقدم أولًا
    await user.click(screen.getByRole('button', { name: 'الصفحة السابقة' }))
    await user.click(
      screen.getByRole('columnheader', { name: /تاريخ الإضافة/ }),
    )
    const sortedRows = screen.getAllByRole('row')
    expect(sortedRows[1]).toHaveTextContent('مؤسسة النور التجارية')
  })

  it('تعرض تفاصيل العميل كاملة', async () => {
    const user = userEvent.setup()
    renderWithSeed()
    await screen.findByText('عميل رقم 10')

    await user.click(screen.getByRole('button', { name: 'الصفحة التالية' }))
    await user.click(
      await screen.findByRole('button', {
        name: 'عرض تفاصيل مؤسسة النور التجارية',
      }),
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('CUS-001')).toBeInTheDocument()
    expect(within(dialog).getByText('0550000000')).toBeInTheDocument()
    expect(
      within(dialog).getByText('customer1@example.com'),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText('ملاحظة مهمة للعميل الأول'),
    ).toBeInTheDocument()
  })

  it('تضيف عميلًا جديدًا ببيانات صحيحة وتظهره في القائمة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('مؤسسة النور التجارية')

    await user.click(
      screen.getByRole('button', { name: /إضافة عميل جديد/ }),
    )
    const dialog = await screen.findByRole('dialog')
    await user.type(
      within(dialog).getByLabelText('اسم العميل'),
      'شركة الاختبار الحديثة',
    )
    await user.click(within(dialog).getByLabelText('منشأة'))
    await user.type(
      within(dialog).getByLabelText('رقم الهاتف'),
      '0559998877',
    )
    await user.type(
      within(dialog).getByLabelText('البريد الإلكتروني'),
      'info@modern-test.example.sa',
    )
    await user.type(
      within(dialog).getByLabelText('العنوان'),
      'الرياض — حي الاختبار، شارع الرئيسي',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة العميل' }),
    )

    expect(
      await screen.findByText(/تمت إضافة العميل «شركة الاختبار الحديثة»/),
    ).toBeInTheDocument()
    expect(screen.getByText('شركة الاختبار الحديثة')).toBeInTheDocument()
  })

  it('تعرض رسائل تحقق واضحة عند بيانات غير صحيحة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('مؤسسة النور التجارية')

    await user.click(
      screen.getByRole('button', { name: /إضافة عميل جديد/ }),
    )
    const dialog = await screen.findByRole('dialog')

    // إرسال فارغ
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة العميل' }),
    )
    expect(
      await within(dialog).findByText('أدخل اسم العميل.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('أدخل رقم الهاتف.')).toBeInTheDocument()
    expect(
      within(dialog).getByText('أدخل البريد الإلكتروني.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('أدخل عنوان العميل.')).toBeInTheDocument()

    // هاتف وبريد بصيغة غير صحيحة
    await user.type(within(dialog).getByLabelText('اسم العميل'), 'عميل')
    await user.type(within(dialog).getByLabelText('رقم الهاتف'), '12345')
    await user.type(
      within(dialog).getByLabelText('البريد الإلكتروني'),
      'not-an-email',
    )
    await user.type(
      within(dialog).getByLabelText('العنوان'),
      'الرياض — حي الاختبار',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة العميل' }),
    )

    expect(
      await within(dialog).findByText(/رقم جوال سعودي صحيحًا/),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText('أدخل بريدًا إلكترونيًا صحيحًا.'),
    ).toBeInTheDocument()
  })

  it('ترفض إضافة عميل بهاتف مكرر وتبقي النموذج مفتوحًا', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('مؤسسة النور التجارية')

    await user.click(
      screen.getByRole('button', { name: /إضافة عميل جديد/ }),
    )
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('اسم العميل'), 'عميل مكرر')
    await user.type(
      within(dialog).getByLabelText('رقم الهاتف'),
      '0550000000',
    )
    await user.type(
      within(dialog).getByLabelText('البريد الإلكتروني'),
      'duplicate@example.com',
    )
    await user.type(
      within(dialog).getByLabelText('العنوان'),
      'الرياض — حي الاختبار',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة العميل' }),
    )

    expect(
      await within(dialog).findByRole('alert'),
    ).toHaveTextContent('رقم الهاتف مسجل لعميل آخر')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('تعدل بيانات عميل موجود وتحدث القائمة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('أحمد الشمري')

    await user.click(
      screen.getByRole('button', { name: 'تعديل أحمد الشمري' }),
    )
    const dialog = await screen.findByRole('dialog')
    const nameInput = within(dialog).getByLabelText('اسم العميل')
    expect(nameInput).toHaveValue('أحمد الشمري')

    await user.clear(nameInput)
    await user.type(nameInput, 'أحمد محمد الشمري')
    await user.click(
      within(dialog).getByRole('button', { name: 'حفظ التعديلات' }),
    )

    expect(
      await screen.findByText(/تم حفظ تعديلات العميل «أحمد محمد الشمري»/),
    ).toBeInTheDocument()
    expect(screen.getByText('أحمد محمد الشمري')).toBeInTheDocument()
  })

  it('تعرض حالة الفراغ وحالة لا نتائج', async () => {
    const user = userEvent.setup()
    const empty = renderCustomers(createMockCustomersService([], 0))

    expect(await screen.findByText('لا يوجد عملاء بعد')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /إضافة أول عميل/ }),
    ).toBeInTheDocument()
    empty.unmount()

    renderWithSeed(3)
    await screen.findByText('مؤسسة النور التجارية')
    await user.type(
      screen.getByLabelText('البحث عن عميل'),
      'اسم غير موجود إطلاقًا',
    )
    expect(
      await screen.findByText('لا توجد نتائج مطابقة للبحث أو الفلترة'),
    ).toBeInTheDocument()
  })

  it('تعرض حالة الخطأ مع إعادة المحاولة', async () => {
    const user = userEvent.setup()
    const fallback = createMockCustomersService([seedCustomer(0)], 0)
    const service: CustomersService = {
      listCustomers: vi
        .fn()
        .mockRejectedValueOnce(new Error('network'))
        .mockImplementation(() => fallback.listCustomers()),
      createCustomer: fallback.createCustomer,
      updateCustomer: fallback.updateCustomer,
    }
    renderCustomers(service)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر تحميل قائمة العملاء',
    )

    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
    expect(await screen.findByText('عميل رقم 1')).toBeInTheDocument()
  })
})
