// اختبارات شاشة فاتورة المبيعات SALES-INVOICE-001
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import { createMockCustomersService } from '../../../src/features/customers/mockCustomersService'
import type { Customer } from '../../../src/features/customers/mockCustomersService'
import { createMockProductsService } from '../../../src/features/products/mockProductsService'
import type { Product } from '../../../src/features/products/mockProductsService'
import { createInventoryService } from '../../../src/features/sales-invoice/inventoryService'
import { createMockSalesInvoiceService } from '../../../src/features/sales-invoice/mockSalesInvoiceService'
import SalesInvoicePage from '../../../src/features/sales-invoice/SalesInvoicePage'

const now = new Date(2026, 0, 1)

const seedCustomers: Customer[] = [
  {
    id: 'customer-1',
    code: 'CUS-001',
    name: 'مؤسسة النور التجارية',
    type: 'organization',
    phone: '0551234567',
    email: 'info@alnoor.example.sa',
    address: 'الرياض',
    notes: '',
    createdAt: now,
    updatedAt: now,
  },
]

const seedProducts: Product[] = [
  {
    id: 'product-1',
    code: 'SKU-001',
    name: 'ورق طباعة A4',
    category: 'قرطاسية ومستلزمات مكتبية',
    salePrice: 145,
    purchaseCost: 102,
    quantity: 86,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'product-2',
    code: 'SKU-002',
    name: 'منتج موقوف',
    category: 'أخرى',
    salePrice: 100,
    purchaseCost: 70,
    quantity: 5,
    status: 'inactive',
    createdAt: now,
    updatedAt: now,
  },
]

function renderPage(overrides?: {
  customersService?: ReturnType<typeof createMockCustomersService>
  productsService?: ReturnType<typeof createMockProductsService>
}) {
  const productsService =
    overrides?.productsService ?? createMockProductsService(seedProducts, 0)
  const invoiceService = createMockSalesInvoiceService(
    createInventoryService(productsService),
    0,
  )
  const router = createMemoryRouter(
    [
      {
        path: '/sales-invoice',
        element: (
          <SalesInvoicePage
            customersService={
              overrides?.customersService ??
              createMockCustomersService(seedCustomers, 0)
            }
            productsService={productsService}
            invoiceService={invoiceService}
          />
        ),
      },
    ],
    { initialEntries: ['/sales-invoice'] },
  )
  const view = render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <RouterProvider router={router} />
    </ConfigProvider>,
  )
  return { productsService, invoiceService, ...view }
}

async function selectFirstProduct(user: ReturnType<typeof userEvent.setup>) {
  const select = document.querySelector(
    '[id^="invoice-product-"]',
  ) as HTMLElement
  await user.click(select)
  const option = (await screen.findAllByText(/SKU-001/)).find((element) =>
    element.closest('.ant-select-item-option'),
  )
  expect(option).toBeDefined()
  await user.click(option as HTMLElement)
}

describe('شاشة فاتورة المبيعات', () => {
  it('تعرض حالة التحميل ثم الشاشة بعميل نقدي افتراضي وفاتورة مبسطة', async () => {
    renderPage()
    expect(screen.getByRole('status')).toHaveTextContent(
      'جارٍ تحميل العملاء والمنتجات',
    )
    expect(
      await screen.findByRole('heading', { name: 'فاتورة مبيعات' }),
    ).toBeInTheDocument()
    expect(screen.getByText('مسودة — لم تُصدر بعد')).toBeInTheDocument()
    expect(screen.getByText('فاتورة ضريبية مبسطة')).toBeInTheDocument()
  })

  it('تعرض خطأ التحميل مع إعادة المحاولة دون فقدان الشاشة', async () => {
    const user = userEvent.setup()
    const fallback = createMockProductsService(seedProducts, 0)
    const flaky = {
      ...fallback,
      listProducts: vi
        .fn()
        .mockRejectedValueOnce(new Error('network'))
        .mockImplementation(() => fallback.listProducts()),
    }
    renderPage({ productsService: flaky })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر تحميل العملاء والمنتجات',
    )
    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
    expect(
      await screen.findByRole('heading', { name: 'فاتورة مبيعات' }),
    ).toBeInTheDocument()
  })

  it('تضيف صنفًا وتحسب الصافي وتصدر الفاتورة برقمها وتخصم المخزون', async () => {
    const user = userEvent.setup()
    const { productsService } = renderPage()
    await screen.findByRole('heading', { name: 'فاتورة مبيعات' })

    await selectFirstProduct(user)
    // سعر 145 قبل الضريبة، ضريبة 21.75، صافي 166.75
    expect(await screen.findAllByText(/166\.75/)).not.toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'إصدار الفاتورة' }))
    expect(await screen.findByText(/صدرت الفاتورة INV-/)).toBeInTheDocument()
    expect(screen.getByText(/صادرة INV-/)).toBeInTheDocument()

    const products = await productsService.listProducts()
    expect(products.find((p) => p.id === 'product-1')?.quantity).toBe(85)
  })

  it('تمنع الإصدار دون أصناف وتعرض ملخص الأخطاء', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('heading', { name: 'فاتورة مبيعات' })
    await user.click(screen.getByRole('button', { name: 'إصدار الفاتورة' }))
    expect(await screen.findByText(/دون أصناف/)).toBeInTheDocument()
  })

  it('المعاينة تعرض A4 و80مم وتنبيه QR التجريبي غير الممتثل لزاتكا', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('heading', { name: 'فاتورة مبيعات' })
    await selectFirstProduct(user)
    await user.click(screen.getByRole('button', { name: /معاينة/ }))

    const preview = await screen.findByTestId('invoice-preview')
    expect(
      within(preview).getByText('فاتورة ضريبية مبسطة'),
    ).toBeInTheDocument()
    expect(
      within(preview).getByText(
        'رمز تجريبي — غير معتمد ولا يمتثل لمتطلبات زاتكا',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('إيصال 80مم')).toBeInTheDocument()
  })
})
