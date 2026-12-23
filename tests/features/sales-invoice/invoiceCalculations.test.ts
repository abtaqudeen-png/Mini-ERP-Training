// اختبارات حسابات فاتورة المبيعات SALES-INVOICE-001 بالأمثلة المعتمدة
import { describe, expect, it } from 'vitest'

import {
  calculateInvoice,
  calculatePayment,
  distributeByLargestRemainder,
  toHalalas,
} from '../../../src/features/sales-invoice/invoiceCalculations'

describe('حسابات فاتورة المبيعات', () => {
  it('المثال 1: خصومات سطور، صافي 869.40', () => {
    const totals = calculateInvoice(
      [
        { quantity: 2, unitPriceHalalas: 14500, discountPercent: 0 },
        { quantity: 3, unitPriceHalalas: 6000, discountPercent: 10 },
        { quantity: 1, unitPriceHalalas: 32000, discountPercent: 5 },
      ],
      0,
      15,
    )
    expect(totals.itemsTotalHalalas).toBe(79000)
    expect(totals.totalDiscountHalalas).toBe(3400)
    expect(totals.taxableTotalHalalas).toBe(75600)
    expect(totals.vatTotalHalalas).toBe(11340)
    expect(totals.netHalalas).toBe(86940)
  })

  it('المثال 1 مع خصم فاتورة موزع 50.00: حصص وضرائب وصافي 811.89', () => {
    const totals = calculateInvoice(
      [
        { quantity: 2, unitPriceHalalas: 14500, discountPercent: 0 },
        { quantity: 3, unitPriceHalalas: 6000, discountPercent: 10 },
        { quantity: 1, unitPriceHalalas: 32000, discountPercent: 5 },
      ],
      5000,
      15,
    )
    expect(
      totals.lines.map((line) => line.invoiceDiscountShareHalalas),
    ).toEqual([1918, 1071, 2011])
    expect(totals.lines.map((line) => line.taxableHalalas)).toEqual([
      27082, 15129, 28389,
    ])
    expect(totals.lines.map((line) => line.vatHalalas)).toEqual([
      4062, 2269, 4258,
    ])
    expect(totals.vatTotalHalalas).toBe(10589)
    expect(totals.netHalalas).toBe(81189)
  })

  it('مثال التقريب 2: ضريبة كل سطر 1.515 تُقرَّب 1.52 والمجموع 4.56', () => {
    const totals = calculateInvoice(
      [
        { quantity: 1, unitPriceHalalas: 1010, discountPercent: 0 },
        { quantity: 1, unitPriceHalalas: 1010, discountPercent: 0 },
        { quantity: 1, unitPriceHalalas: 1010, discountPercent: 0 },
      ],
      0,
      15,
    )
    expect(totals.lines.map((line) => line.vatHalalas)).toEqual([
      152, 152, 152,
    ])
    expect(totals.vatTotalHalalas).toBe(456)
  })

  it('مثال 5: توزيع خصم مع فرق تقريب يطابق الخصم بالهللة، صافي 103.50', () => {
    const totals = calculateInvoice(
      [
        { quantity: 1, unitPriceHalalas: 3333, discountPercent: 0 },
        { quantity: 1, unitPriceHalalas: 3333, discountPercent: 0 },
        { quantity: 1, unitPriceHalalas: 3334, discountPercent: 0 },
      ],
      1000,
      15,
    )
    expect(
      totals.lines.map((line) => line.invoiceDiscountShareHalalas),
    ).toEqual([333, 333, 334])
    expect(totals.taxableTotalHalalas).toBe(9000)
    expect(totals.vatTotalHalalas).toBe(1350)
    expect(totals.netHalalas).toBe(10350)
  })

  it('توزيع أكبر باقٍ: التعادل بترتيب السطور والحصة لا تتجاوز الأساس', () => {
    expect(distributeByLargestRemainder(100, [100, 100, 100])).toEqual([
      34, 33, 33,
    ])
    expect(distributeByLargestRemainder(500, [100, 900])).toEqual([50, 450])
    const shares = distributeByLargestRemainder(999, [333, 333, 334])
    expect(shares.reduce((sum, share) => sum + share, 0)).toBe(999)
    shares.forEach((share, index) =>
      expect(share).toBeLessThanOrEqual([333, 333, 334][index]),
    )
  })

  it('تحويل الريال لهللات بتقريب Half-Up دون خداع الأعداد العائمة', () => {
    expect(toHalalas(2.675)).toBe(268)
    expect(toHalalas(869.4)).toBe(86940)
    expect(toHalalas(0.005)).toBe(1)
  })

  it('الدفع: فصل الصافي والمستلم والباقي والمتبقي', () => {
    expect(calculatePayment(86940, 90000, 'cash')).toEqual({
      paidActualHalalas: 86940,
      remainingHalalas: 0,
      changeHalalas: 3060,
    })
    expect(calculatePayment(86940, 50000, 'cash')).toEqual({
      paidActualHalalas: 50000,
      remainingHalalas: 36940,
      changeHalalas: 0,
    })
    expect(calculatePayment(86940, 90000, 'card').changeHalalas).toBe(0)
  })
})
