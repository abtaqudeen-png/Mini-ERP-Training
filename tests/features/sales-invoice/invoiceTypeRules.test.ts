// اختبارات قواعد نوع فاتورة المبيعات SALES-INVOICE-001
import { describe, expect, it } from 'vitest'

import {
  decideInvoiceType,
  isValidSaudiVatNumber,
} from '../../../src/features/sales-invoice/invoiceTypeRules'

const base = { supplyValueHalalas: 200_000 }

describe('قواعد تحديد نوع الفاتورة', () => {
  it('مستهلك نهائي لاستهلاكه الشخصي: مبسطة', () => {
    const decision = decideInvoiceType({
      ...base,
      buyerTaxStatus: 'final-consumer',
      transactionNature: 'personal-consumption',
    })
    expect(decision.type).toBe('simplified')
    expect(decision.needsReview).toBe(false)
  })

  it('مشترٍ مسجل في توريد لنشاط: ضريبية ورقم ضريبي مطلوب', () => {
    const decision = decideInvoiceType({
      ...base,
      buyerTaxStatus: 'registered',
      transactionNature: 'business-supply',
    })
    expect(decision.type).toBe('tax')
    expect(decision.vatNumberRequired).toBe(true)
  })

  it('استثناء المادة 53 لمشترٍ مسجل عند اختيار موثق وتوريد يقل عن 1000', () => {
    const decision = decideInvoiceType({
      buyerTaxStatus: 'registered',
      transactionNature: 'business-supply',
      supplyValueHalalas: 99_999,
      applySimplifiedException: true,
    })
    expect(decision.type).toBe('simplified')
    expect(decision.vatNumberRequired).toBe(false)
  })

  it('الاستثناء لا ينطبق عند 1000 فأكثر: مراجعة مستخدم لا تخمين', () => {
    const decision = decideInvoiceType({
      buyerTaxStatus: 'registered',
      transactionNature: 'business-supply',
      supplyValueHalalas: 100_000,
      applySimplifiedException: true,
    })
    expect(decision.type).toBeNull()
    expect(decision.needsReview).toBe(true)
  })

  it('غير مسجل بحسب طبيعته: مستهلك مبسطة وكيان لنشاطه ضريبية', () => {
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'unregistered',
        transactionNature: 'personal-consumption',
        buyerKind: 'natural-person',
      }).type,
    ).toBe('simplified')
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'unregistered',
        transactionNature: 'business-supply',
        buyerKind: 'legal-entity',
      }).type,
    ).toBe('tax')
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'unregistered',
        transactionNature: 'business-supply',
        buyerKind: 'sole-establishment',
      }).type,
    ).toBe('tax')
  })

  it('جهة حكومية بطبيعة التوريد لا بصفتها وحدها', () => {
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'government',
        transactionNature: 'government-supply',
      }).type,
    ).toBe('tax')
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'government',
        transactionNature: 'personal-consumption',
      }).type,
    ).toBe('simplified')
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'government',
        transactionNature: 'business-supply',
      }).needsReview,
    ).toBe(true)
  })

  it('نقص البيانات أو تعارضها: يتطلب مراجعة المستخدم', () => {
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'unknown',
        transactionNature: 'personal-consumption',
      }).needsReview,
    ).toBe(true)
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'unregistered',
        transactionNature: 'business-supply',
        buyerKind: 'unknown',
      }).needsReview,
    ).toBe(true)
    expect(
      decideInvoiceType({
        ...base,
        buyerTaxStatus: 'final-consumer',
        transactionNature: 'business-supply',
      }).needsReview,
    ).toBe(true)
  })

  it('صيغة الرقم الضريبي: 15 رقمًا يبدأ وينتهي بـ 3', () => {
    expect(isValidSaudiVatNumber('300000000000003')).toBe(true)
    expect(isValidSaudiVatNumber('300000000000004')).toBe(false)
    expect(isValidSaudiVatNumber('123')).toBe(false)
    expect(isValidSaudiVatNumber('400000000000003')).toBe(false)
  })
})
