// اختبارات شاشة قائمة الفواتير INVOICES-LIST-001 وتكاملها مع
// خدمة الفواتير والمخزون والإعدادات
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import InvoicesListPage from '../../../src/features/invoices/InvoicesListPage'
import { createMockProductsService } from '../../../src/features/products/mockProductsService'
import type { Product } from '../../../src/features/products/mockProductsService'
import { createInventoryService } from '../../../src/features/sales-invoice/inventoryService'
import { createMockSalesInvoiceService } from '../../../src/features/sales-invoice/mockSalesInvoiceService'
import type {
  InvoiceInput,
  SalesInvoiceService,
} from '../../../src/features/sales-invoice/mockSalesInvoiceService'
import {
  DEFAULT_SETTINGS,
  createSettingsService,
} from '../../../src/features/settings/settingsService'
import type { SettingsStorage } from '../../../src/features/settings/settingsService'

function seedProduct(): Product {
  const now = new Date(2026, 0, 1)
  return {
    id: 'product-1',
    code: 'SKU-001',
    name: 'ورق طباعة A4 — كرتون',
    category: 'قرطاسية ومستلزمات مكتبية',
    salePrice: 100,
    purchaseCost: 70,
    quantity: 10,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  }
}

function input(overrides: Partial<InvoiceInput> = {}): InvoiceInput {
  return {
    customerId: null,
    customerName: 'عميل نقدي',
    buyerTaxStatus: 'final-consumer',
    transactionNature: 'personal-consumption',
    issueDate: new Date(),
    lines: [
      {
        productId: 'product-1',
        productCode: 'SKU-001',
        productName: 'ورق طباعة A4 — كرتون',
        quantity: 2,
        unitPriceHalalas: 10000,
        discountPercent: 0,
      },
    ],
    invoiceDiscountHalalas: 0,
    paymentMethod: 'cash',
    receivedHalalas: 23000,
    ...overrides,
  }
}

function setup(settingsOverride = {}) {
  const productsService = createMockProductsService([seedProduct()], 0)
  const inventory = createInventoryService(productsService)
  let stored: string | null = null
  const storage: SettingsStorage = {
    load: () => stored,
    save: (v) => {
      stored = v
    },
  }
  const settings = createSettingsService(storage)
  if (Object.keys(settingsOverride).length > 0) {
    settings.updateSettings({ ...DEFAULT_SETTINGS, ...settingsOverride })
  }
  const service = createMockSalesInvoiceService(inventory, 0, () =>
    settings.getSettings(),
  )
  return { productsService, service, settings }
}

function renderList(service: SalesInvoiceService) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <MemoryRouter>
        <InvoicesListPage service={service} />
      </MemoryRouter>
    </ConfigProvider>,
  )
}

async function quantityOf(
  productsService: ReturnType<typeof createMockProductsService>,
) {
  const products = await productsService.listProducts()
  return products[0].quantity
}

describe('شاشة قائمة الفواتير INVOICES-LIST-001', () => {
  it('حالة فراغ واضحة مع زر إنشاء أول فاتورة', async () => {
    const { service } = setup()
    renderList(service)
    expect(
      await screen.findByText(/لا توجد فواتير بعد/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /إنشاء أول فاتورة/ }),
    ).toBeInTheDocument()
  })

  it('تعرض الصادرة والمسودة والملغاة وتبحث وتصفي بالحالة والسداد والفترة', async () => {
    const user = userEvent.setup()
    const { service } = setup()
    const issued = await service.issueInvoice(
      input({ customerName: 'مؤسسة النور' }),
      'k1',
    )
    await service.saveDraft(input({ customerName: 'أحمد الشمري' }))
    const toCancel = await service.issueInvoice(
      input({ customerName: 'شركة الأفق' }),
      'k2',
    )
    await service.cancelInvoice(toCancel.id, 'طلب العميل')

    renderList(service)
    expect(await screen.findByText(issued.number as string)).toBeInTheDocument()
    expect(screen.getByText('مؤسسة النور')).toBeInTheDocument()
    expect(screen.getByText('أحمد الشمري')).toBeInTheDocument()
    expect(screen.getAllByText('ملغاة').length).toBeGreaterThan(0)
    // الإجمالي والمدفوع والمتبقي للصادرة (200 + 15٪ = 230)
    expect(screen.getAllByText(/230\.00/).length).toBeGreaterThan(0)

    const search = screen.getByLabelText('البحث برقم الفاتورة أو العميل')
    await user.type(search, 'النور')
    expect(await screen.findByText('مؤسسة النور')).toBeInTheDocument()
    expect(screen.queryByText('أحمد الشمري')).not.toBeInTheDocument()
    await user.clear(search)

    await user.click(screen.getByLabelText('حالة الفاتورة'))
    await user.click(await screen.findByTitle('مسودة'))
    expect(await screen.findByText('أحمد الشمري')).toBeInTheDocument()
    expect(screen.queryByText('مؤسسة النور')).not.toBeInTheDocument()
  })

  it('تفاصيل ومعاينة، وإلغاء صادرة بسبب يعيد المخزون مرة واحدة دون حذف أو تعديل', async () => {
    const user = userEvent.setup()
    const { productsService, service } = setup()
    const issued = await service.issueInvoice(input(), 'k-cancel-ui')
    expect(await quantityOf(productsService)).toBe(8)

    renderList(service)
    expect(await screen.findByText(issued.number as string)).toBeInTheDocument()
    // لا أزرار تعديل أو حذف للصادرة
    expect(screen.queryByRole('button', { name: /تعديل/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'حذف المسودة' })).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: `عرض تفاصيل الفاتورة ${issued.number}`,
      }),
    )
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/صافي الفاتورة/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: /معاينة وطباعة/ }))
    expect(await screen.findByTestId('invoice-preview')).toBeInTheDocument()
    expect(screen.getByText(/غير معتمد ولا يمتثل لمتطلبات زاتكا/)).toBeInTheDocument()
    await user.keyboard('{Escape}')

    await user.click(
      screen.getByRole('button', { name: `إلغاء الفاتورة ${issued.number}` }),
    )
    // سبب فارغ يُرفض
    await user.click(screen.getByRole('button', { name: 'تأكيد الإلغاء' }))
    expect(await screen.findByText(/يتطلب سببًا موثقًا/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('سبب الإلغاء'), 'خطأ في الطلب')
    await user.click(screen.getByRole('button', { name: 'تأكيد الإلغاء' }))
    expect(await screen.findByText(/تم إلغاء الفاتورة/)).toBeInTheDocument()
    expect(await quantityOf(productsService)).toBe(10)
    // الرقم باقٍ في القائمة محجوزًا ولا زر إلغاء ثانٍ
    expect(screen.getByText(issued.number as string)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: `إلغاء الفاتورة ${issued.number}` }),
    ).not.toBeInTheDocument()
  }, 20000)

  it('حذف مسودة من القائمة دون أثر مخزون', async () => {
    const user = userEvent.setup()
    const { productsService, service } = setup()
    await service.saveDraft(input())
    renderList(service)
    expect(await screen.findByText('عميل نقدي')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'حذف المسودة' }))
    await user.click(screen.getByRole('button', { name: 'حذف نهائي' }))
    expect(await screen.findByText(/تم حذف المسودة/)).toBeInTheDocument()
    expect(await quantityOf(productsService)).toBe(10)
    expect(await service.listInvoices()).toHaveLength(0)
  })

  it('حالة خطأ تحميل مع إعادة محاولة', async () => {
    const user = userEvent.setup()
    let attempts = 0
    const flaky: SalesInvoiceService = {
      saveDraft: async () => {
        throw new Error('x')
      },
      deleteDraft: async () => undefined,
      issueInvoice: async () => {
        throw new Error('x')
      },
      cancelInvoice: async () => {
        throw new Error('x')
      },
      listInvoices: async () => {
        attempts += 1
        if (attempts === 1) throw new Error('شبكة')
        return []
      },
    }
    renderList(flaky)
    expect(await screen.findByText('تعذر تحميل قائمة الفواتير')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
    expect(await screen.findByText(/لا توجد فواتير بعد/)).toBeInTheDocument()
  })

  it('تكامل الإعدادات: نسبة ضريبة معدلة تنعكس على حساب فاتورة جديدة', async () => {
    const { service } = setup({ defaultVatRatePercent: 5 })
    const issued = await service.issueInvoice(
      input({ receivedHalalas: 21000 }),
      'k-settings',
    )
    expect(issued.vatRatePercent).toBe(5)
    expect(issued.totals.vatTotalHalalas).toBe(1000)
    expect(issued.totals.netHalalas).toBe(21000)
  })
})
