// اختبارات خدمة إدارة فاتورة المبيعات SALES-INVOICE-001:
// إصدار وإلغاء ومخزون ومنع تكرار وترقيم سنوي وتحقق
import { describe, expect, it } from 'vitest'

import { createMockProductsService } from '../../../src/features/products/mockProductsService'
import type { Product } from '../../../src/features/products/mockProductsService'
import { createInventoryService } from '../../../src/features/sales-invoice/inventoryService'
import { createMockSalesInvoiceService } from '../../../src/features/sales-invoice/mockSalesInvoiceService'
import type { InvoiceInput } from '../../../src/features/sales-invoice/mockSalesInvoiceService'

function seedProduct(overrides: Partial<Product> = {}): Product {
  const now = new Date(2026, 0, 1)
  return {
    id: 'product-1',
    code: 'SKU-001',
    name: 'ورق طباعة A4 — كرتون',
    category: 'قرطاسية ومستلزمات مكتبية',
    salePrice: 145,
    purchaseCost: 102,
    quantity: 10,
    status: 'active',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function setup(products: Product[] = [seedProduct()]) {
  const productsService = createMockProductsService(products, 0)
  const inventory = createInventoryService(productsService)
  const service = createMockSalesInvoiceService(inventory, 0)
  return { productsService, service }
}

function validInput(overrides: Partial<InvoiceInput> = {}): InvoiceInput {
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
        unitPriceHalalas: 14500,
        discountPercent: 0,
      },
    ],
    invoiceDiscountHalalas: 0,
    paymentMethod: 'cash',
    receivedHalalas: 33350,
    ...overrides,
  }
}

async function quantityOf(
  productsService: ReturnType<typeof createMockProductsService>,
  id = 'product-1',
) {
  const products = await productsService.listProducts()
  return products.find((product) => product.id === id)?.quantity
}

describe('خدمة إدارة فاتورة المبيعات', () => {
  it('تصدر فاتورة برقم سنوي وتخصم المخزون عند الإصدار فقط', async () => {
    const { productsService, service } = setup()
    const draft = await service.saveDraft(validInput())
    expect(draft.number).toBeNull()
    expect(await quantityOf(productsService)).toBe(10)

    const issued = await service.issueInvoice(validInput(), 'key-1', draft.id)
    expect(issued.number).toMatch(/^INV-\d{4}-0001$/)
    expect(issued.status).toBe('issued')
    expect(issued.paymentStatus).toBe('paid')
    expect(issued.totals.netHalalas).toBe(33350)
    expect(await quantityOf(productsService)).toBe(8)
  })

  it('منع التكرار: المفتاح نفسه يعيد الفاتورة نفسها دون خصم ثانٍ', async () => {
    const { productsService, service } = setup()
    const first = await service.issueInvoice(validInput(), 'key-dup')
    const second = await service.issueInvoice(validInput(), 'key-dup')
    const [third, fourth] = await Promise.all([
      service.issueInvoice(validInput(), 'key-dup'),
      service.issueInvoice(validInput(), 'key-dup'),
    ])
    expect(second.number).toBe(first.number)
    expect(third.id).toBe(first.id)
    expect(fourth.id).toBe(first.id)
    expect(await quantityOf(productsService)).toBe(8)
    expect(await service.listInvoices()).toHaveLength(1)
  })

  it('إلغاء مصدرة يعيد الكمية مرة واحدة ويبقي الرقم محجوزًا', async () => {
    const { productsService, service } = setup()
    const issued = await service.issueInvoice(validInput(), 'key-cancel')
    const cancelled = await service.cancelInvoice(issued.id, 'خطأ في الطلب')
    expect(cancelled.status).toBe('cancelled')
    expect(await quantityOf(productsService)).toBe(10)

    const again = await service.cancelInvoice(issued.id, 'تكرار')
    expect(again.status).toBe('cancelled')
    expect(await quantityOf(productsService)).toBe(10)

    const next = await service.issueInvoice(validInput(), 'key-next')
    expect(next.number).toMatch(/-0002$/)
  })

  it('الترقيم يبدأ من 0001 كل سنة بسنة تاريخ الإصدار', async () => {
    const { service } = setup()
    const in2025 = await service.issueInvoice(
      validInput({ issueDate: new Date('2025-12-31T10:00:00+03:00') }),
      'key-2025',
    )
    const in2026 = await service.issueInvoice(
      validInput({ issueDate: new Date('2026-01-01T10:00:00+03:00') }),
      'key-2026',
    )
    const second2026 = await service.issueInvoice(
      validInput({ issueDate: new Date('2026-06-01T10:00:00+03:00') }),
      'key-2026-b',
    )
    expect(in2025.number).toBe('INV-2025-0001')
    expect(in2026.number).toBe('INV-2026-0001')
    expect(second2026.number).toBe('INV-2026-0002')
  })

  it('تمنع الإصدار دون أصناف وبقيم غير صالحة', async () => {
    const { service } = setup()
    await expect(
      service.issueInvoice(validInput({ lines: [] }), 'k-empty'),
    ).rejects.toThrow('دون أصناف')
    await expect(
      service.issueInvoice(
        validInput({
          lines: [{ ...validInput().lines[0], quantity: 0 }],
        }),
        'k-qty',
      ),
    ).rejects.toThrow('أكبر من صفر')
    await expect(
      service.issueInvoice(
        validInput({
          lines: [{ ...validInput().lines[0], unitPriceHalalas: 0 }],
        }),
        'k-price',
      ),
    ).rejects.toThrow('أكبر من صفر')
    await expect(
      service.issueInvoice(
        validInput({
          lines: [{ ...validInput().lines[0], discountPercent: 101 }],
        }),
        'k-disc',
      ),
    ).rejects.toThrow('بين 0٪ و100٪')
    await expect(
      service.issueInvoice(
        validInput({ invoiceDiscountHalalas: 999999 }),
        'k-invdisc',
      ),
    ).rejects.toThrow('يتجاوز مجموع أسس السطور')
    await expect(
      service.issueInvoice(validInput({ receivedHalalas: -1 }), 'k-neg'),
    ).rejects.toThrow('لا يمكن أن يكون سالبًا')
    await expect(
      service.issueInvoice(
        validInput({ paymentMethod: 'card', receivedHalalas: 999999 }),
        'k-over',
      ),
    ).rejects.toThrow('لا يمكن أن يتجاوز صافي الفاتورة')
  })

  it('تمنع بيع موقوف أو نافد أو فوق المتاح مع إعادة تحقق لحظة الإصدار', async () => {
    const inactive = setup([seedProduct({ status: 'inactive' })])
    await expect(
      inactive.service.issueInvoice(validInput(), 'k-inactive'),
    ).rejects.toThrow('موقوف')

    const out = setup([seedProduct({ quantity: 0 })])
    await expect(out.service.issueInvoice(validInput(), 'k-out')).rejects.toThrow(
      'نافد',
    )

    const { productsService, service } = setup()
    const draft = await service.saveDraft(
      validInput({
        lines: [{ ...validInput().lines[0], quantity: 5 }],
        receivedHalalas: 83375,
      }),
    )
    // تغيرت الكمية بين حفظ المسودة والإصدار
    await productsService.adjustProductQuantity('product-1', -8)
    await expect(
      service.issueInvoice(
        validInput({
          lines: [{ ...validInput().lines[0], quantity: 5 }],
          receivedHalalas: 83375,
        }),
        'k-short',
        draft.id,
      ),
    ).rejects.toThrow('لا تكفي')
    expect(await quantityOf(productsService)).toBe(2)
  })

  it('الدفع الجزئي يتطلب عميلًا مسجلًا وتاريخ استحقاق', async () => {
    const { service } = setup()
    await expect(
      service.issueInvoice(validInput({ receivedHalalas: 10000 }), 'k-part'),
    ).rejects.toThrow('عميلًا مسجلًا')

    const issued = await service.issueInvoice(
      validInput({
        customerId: 'customer-1',
        customerName: 'مؤسسة النور التجارية',
        receivedHalalas: 10000,
        dueDate: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      }),
      'k-part-ok',
    )
    expect(issued.paymentStatus).toBe('partially-paid')
    expect(issued.payment.remainingHalalas).toBe(23350)
  })

  it('نوع يحتاج مراجعة أو رقم ضريبي خاطئ أو مفقود يمنع الإصدار', async () => {
    const { service } = setup()
    await expect(
      service.issueInvoice(
        validInput({ buyerTaxStatus: 'unknown' }),
        'k-review',
      ),
    ).rejects.toThrow('يتطلب مراجعة المستخدم')
    await expect(
      service.issueInvoice(
        validInput({
          buyerTaxStatus: 'registered',
          transactionNature: 'business-supply',
        }),
        'k-vat-missing',
      ),
    ).rejects.toThrow('مطلوب للفاتورة الضريبية')
    await expect(
      service.issueInvoice(
        validInput({ buyerVatNumber: '123' }),
        'k-vat-format',
      ),
    ).rejects.toThrow('15 رقمًا')
  })
})
