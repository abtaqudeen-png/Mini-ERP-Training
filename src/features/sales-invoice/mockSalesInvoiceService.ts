// خدمة إدارة فاتورة المبيعات SALES-INVOICE-001 (بيانات وهمية)
//
// تملك الحالات والانتقالات (مسودة/صادرة/ملغاة وحالة السداد)
// والترقيم السنوي INV-YYYY-NNNN والتحقق من القواعد، وتعيد أخطاء
// عربية واضحة للواجهة. الإصدار ذرّي داخل الخدمة: تحقق ثم ترقيم ثم
// خصم مخزون ثم تغيير حالة، أو لا شيء. لكل مسودة مفتاح عملية إصدار
// واحد، فالنقر المتكرر أو إعادة المحاولة يعيد الفاتورة نفسها برقمها
// دون فاتورة ثانية أو خصم مخزون ثانٍ. رقم الملغاة يبقى محجوزًا.
// الحالة في ذاكرة الجلسة فقط وتزول بإعادة تشغيل التطبيق.

import { settingsService } from '../settings/settingsService'
import type { SystemSettings } from '../settings/settingsService'
import {
  calculateInvoice,
  calculatePayment,
} from './invoiceCalculations'
import type {
  InvoiceTotals,
  PaymentCalculation,
  PaymentMethod,
} from './invoiceCalculations'
import {
  decideInvoiceType,
  isValidSaudiVatNumber,
} from './invoiceTypeRules'
import type {
  BuyerKind,
  BuyerTaxStatus,
  InvoiceType,
  TransactionNature,
} from './invoiceTypeRules'
import { mockInventoryService, shortageMessage } from './inventoryService'
import type { InventoryService } from './inventoryService'

export type InvoiceStatus = 'draft' | 'issued' | 'cancelled'
export type PaymentStatus = 'unpaid' | 'partially-paid' | 'paid'

export interface InvoiceLineInput {
  productId: string
  // لقطة اسم المنتج ورمزه وقت الإصدار
  productCode: string
  productName: string
  quantity: number
  unitPriceHalalas: number
  discountPercent: number
}

export interface InvoiceInput {
  // عميل مسجل اختياري؛ null تعني عميلًا نقديًا
  customerId: string | null
  customerName: string
  buyerTaxStatus: BuyerTaxStatus
  transactionNature: TransactionNature
  buyerKind?: BuyerKind
  buyerVatNumber?: string
  applySimplifiedException?: boolean
  issueDate: Date
  dueDate?: Date | null
  lines: InvoiceLineInput[]
  invoiceDiscountHalalas: number
  paymentMethod: PaymentMethod
  receivedHalalas: number
  notes?: string
}

export interface SalesInvoice {
  id: string
  // الرقم الرسمي عند الإصدار فقط، null للمسودة
  number: string | null
  status: InvoiceStatus
  paymentStatus: PaymentStatus | null
  type: InvoiceType | null
  typeReasons: string[]
  input: InvoiceInput
  totals: InvoiceTotals
  payment: PaymentCalculation
  vatRatePercent: number
  operationKey: string
  cancelReason?: string
  createdAt: Date
  issuedAt?: Date
}

export interface SalesInvoiceService {
  saveDraft: (input: InvoiceInput) => Promise<SalesInvoice>
  deleteDraft: (id: string) => Promise<void>
  issueInvoice: (
    input: InvoiceInput,
    operationKey: string,
    draftId?: string,
  ) => Promise<SalesInvoice>
  cancelInvoice: (id: string, reason: string) => Promise<SalesInvoice>
  listInvoices: () => Promise<SalesInvoice[]>
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'مسودة',
  issued: 'صادرة',
  cancelled: 'ملغاة',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'غير مدفوعة',
  'partially-paid': 'مدفوعة جزئيًا',
  paid: 'مدفوعة',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'نقدي',
  card: 'شبكة / مدى',
  transfer: 'تحويل بنكي',
  credit: 'آجل',
  other: 'أخرى',
}

// سنة تاريخ الإصدار بتوقيت السعودية لقاعدة الترقيم السنوي
export function issueYearInSaudi(date: Date): number {
  const year = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
  }).format(date)
  return Number(year)
}

function delay(ms: number): Promise<void> {
  return ms > 0
    ? new Promise((resolve) => setTimeout(resolve, ms))
    : Promise.resolve()
}

function cloneInvoice(invoice: SalesInvoice): SalesInvoice {
  return {
    ...invoice,
    input: {
      ...invoice.input,
      lines: invoice.input.lines.map((line) => ({ ...line })),
    },
    totals: {
      ...invoice.totals,
      lines: invoice.totals.lines.map((line) => ({ ...line })),
    },
    payment: { ...invoice.payment },
    typeReasons: [...invoice.typeReasons],
  }
}

// التحقق من قواعد الإصدار في الخدمة نفسها، لا في الواجهة وحدها
function validateForIssue(
  input: InvoiceInput,
  totals: InvoiceTotals,
  now: Date,
): string[] {
  const errors: string[] = []

  if (input.lines.length === 0) {
    errors.push('لا يمكن إصدار فاتورة دون أصناف.')
  }
  for (const line of input.lines) {
    if (!line.productId) {
      errors.push('كل سطر يجب أن يكون بمنتج مختار.')
      break
    }
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      errors.push(`كمية «${line.productName}» يجب أن تكون عددًا صحيحًا أكبر من صفر.`)
    }
    if (line.unitPriceHalalas <= 0) {
      errors.push(`سعر «${line.productName}» يجب أن يكون أكبر من صفر.`)
    }
    if (line.discountPercent < 0 || line.discountPercent > 100) {
      errors.push(`خصم «${line.productName}» يجب أن يكون بين 0٪ و100٪.`)
    }
  }

  const basesTotal = totals.lines.reduce(
    (sum, line) => sum + line.baseHalalas,
    0,
  )
  if (input.invoiceDiscountHalalas < 0) {
    errors.push('خصم الفاتورة لا يمكن أن يكون سالبًا.')
  } else if (input.invoiceDiscountHalalas > basesTotal) {
    errors.push('خصم الفاتورة يتجاوز مجموع أسس السطور بعد خصوماتها.')
  }

  if (input.issueDate.getTime() > now.getTime()) {
    errors.push('تاريخ الإصدار لا يمكن أن يكون في المستقبل.')
  }

  if (
    input.buyerVatNumber &&
    input.buyerVatNumber.trim() !== '' &&
    !isValidSaudiVatNumber(input.buyerVatNumber)
  ) {
    errors.push('الرقم الضريبي يجب أن يتكون من 15 رقمًا يبدأ وينتهي بالرقم 3.')
  }

  if (input.receivedHalalas < 0) {
    errors.push('المبلغ المستلم لا يمكن أن يكون سالبًا.')
  }
  if (
    input.paymentMethod !== 'cash' &&
    input.receivedHalalas > totals.netHalalas
  ) {
    errors.push('المبلغ المستلم بغير النقدي لا يمكن أن يتجاوز صافي الفاتورة.')
  }

  const remaining = totals.netHalalas - Math.min(
    Math.max(input.receivedHalalas, 0),
    totals.netHalalas,
  )
  if (remaining > 0 || input.paymentMethod === 'credit') {
    if (!input.customerId) {
      errors.push('الدفع الجزئي أو الآجل يتطلب عميلًا مسجلًا، لا عميلًا نقديًا.')
    }
    if (!input.dueDate) {
      errors.push('الدفع الجزئي أو الآجل يتطلب تاريخ استحقاق.')
    }
  }

  return errors
}

export function createMockSalesInvoiceService(
  inventory: InventoryService = mockInventoryService,
  delayMs = 250,
  // إعدادات النظام لحظة البناء؛ قابلة للحقن في الاختبارات
  settingsProvider: () => SystemSettings = () =>
    settingsService.getSettings(),
): SalesInvoiceService {
  const invoices = new Map<string, SalesInvoice>()
  const issuedByOperationKey = new Map<string, string>()
  const inFlightByOperationKey = new Map<string, Promise<SalesInvoice>>()
  const countersByYear = new Map<number, number>()
  const usedNumbers = new Set<string>()
  let sequence = 0

  function buildInvoice(
    input: InvoiceInput,
    status: InvoiceStatus,
    operationKey: string,
    existing?: SalesInvoice,
  ): SalesInvoice {
    const settings = settingsProvider()
    const vatRatePercent = settings.defaultVatRatePercent
    const totals = calculateInvoice(
      input.lines,
      input.invoiceDiscountHalalas,
      vatRatePercent,
    )
    const decision = decideInvoiceType({
      buyerTaxStatus: input.buyerTaxStatus,
      transactionNature: input.transactionNature,
      buyerKind: input.buyerKind,
      supplyValueHalalas: totals.netHalalas,
      applySimplifiedException: input.applySimplifiedException,
      buyerVatNumber: input.buyerVatNumber,
      simplifiedExceptionThresholdHalalas:
        settings.simplifiedExceptionThresholdHalalas,
    })
    const payment = calculatePayment(
      totals.netHalalas,
      input.receivedHalalas,
      input.paymentMethod,
    )
    sequence += 1
    return {
      id: existing?.id ?? `invoice-${sequence}-${Date.now()}`,
      number: existing?.number ?? null,
      status,
      paymentStatus:
        status === 'draft'
          ? null
          : payment.remainingHalalas <= 0
            ? 'paid'
            : payment.paidActualHalalas > 0
              ? 'partially-paid'
              : 'unpaid',
      type: decision.type,
      typeReasons: decision.reasons,
      input: {
        ...input,
        lines: input.lines.map((line) => ({ ...line })),
      },
      totals,
      payment,
      vatRatePercent,
      operationKey,
      createdAt: existing?.createdAt ?? new Date(),
      issuedAt: existing?.issuedAt,
    }
  }

  async function issueOnce(
  input: InvoiceInput,
  operationKey: string,
  draftId?: string,
): Promise<SalesInvoice> {
    // منع التكرار: المفتاح نفسه يعيد الفاتورة الصادرة نفسها
    const existingId = issuedByOperationKey.get(operationKey)
    if (existingId) {
      const existing = invoices.get(existingId)
      if (existing) {
        return cloneInvoice(existing)
      }
    }

    await delay(delayMs)

    const draft = draftId ? invoices.get(draftId) : undefined
    if (draft && draft.status !== 'draft') {
      throw new Error('هذه الفاتورة صدرت بالفعل ولا يمكن إصدارها مجددًا.')
    }

    const candidate = buildInvoice(input, 'issued', operationKey, draft)

    const errors = validateForIssue(input, candidate.totals, new Date())
    if (candidate.type === null) {
      errors.push(
        `يتطلب مراجعة المستخدم: ${candidate.typeReasons.join(' ')}`,
      )
    }
    const decision = decideInvoiceType({
      buyerTaxStatus: input.buyerTaxStatus,
      transactionNature: input.transactionNature,
      buyerKind: input.buyerKind,
      supplyValueHalalas: candidate.totals.netHalalas,
      applySimplifiedException: input.applySimplifiedException,
      buyerVatNumber: input.buyerVatNumber,
      simplifiedExceptionThresholdHalalas:
        settingsProvider().simplifiedExceptionThresholdHalalas,
    })
    if (
      decision.vatNumberRequired &&
      (!input.buyerVatNumber || input.buyerVatNumber.trim() === '')
    ) {
      errors.push(
        'الرقم الضريبي للمشتري المسجل مطلوب للفاتورة الضريبية.',
      )
    }
    if (errors.length > 0) {
      throw new Error(errors.join(' '))
    }

    // إعادة التحقق من المتاح لحظة الإصدار، قبل أي أثر
    const stockLines = input.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
    }))
    const shortages = await inventory.checkAvailability(stockLines)
    if (shortages.length > 0) {
      throw new Error(shortages.map(shortageMessage).join(' '))
    }

    // الترقيم السنوي: سنة تاريخ الإصدار، والتسلسل يبدأ من 0001 كل سنة
    const year = issueYearInSaudi(input.issueDate)
    const nextSequence = (countersByYear.get(year) ?? 0) + 1
    const number = `INV-${year}-${String(nextSequence).padStart(4, '0')}`
    if (usedNumbers.has(number)) {
      throw new Error('رقم الفاتورة مستخدم بالفعل، تعذر الإصدار.')
    }

    // خصم المخزون مرة واحدة بمفتاح العملية، ثم تثبيت الفاتورة
    await inventory.deductStock(stockLines, `issue:${operationKey}`)

    countersByYear.set(year, nextSequence)
    usedNumbers.add(number)
    candidate.number = number
    candidate.issuedAt = new Date()
    invoices.set(candidate.id, candidate)
    issuedByOperationKey.set(operationKey, candidate.id)
    return cloneInvoice(candidate)
  }

  return {
    async saveDraft(input) {
      await delay(delayMs)
      const draft = buildInvoice(input, 'draft', `draft-${Date.now()}`)
      invoices.set(draft.id, draft)
      return cloneInvoice(draft)
    },

    async deleteDraft(id) {
      await delay(delayMs)
      const existing = invoices.get(id)
      if (!existing) {
        throw new Error('المسودة المطلوبة غير موجودة.')
      }
      if (existing.status !== 'draft') {
        throw new Error('لا يمكن حذف فاتورة صادرة أو ملغاة.')
      }
      invoices.delete(id)
    },

    issueInvoice(input, operationKey, draftId) {
      // طلبات متزامنة بالمفتاح نفسه تشترك في التنفيذ الواحد نفسه
      const inFlight = inFlightByOperationKey.get(operationKey)
      if (inFlight) {
        return inFlight.then(cloneInvoice)
      }
      const promise = issueOnce(input, operationKey, draftId)
      inFlightByOperationKey.set(operationKey, promise)
      return promise
        .then(cloneInvoice)
        .finally(() => inFlightByOperationKey.delete(operationKey))
    },

    async cancelInvoice(id, reason) {
      await delay(delayMs)
      const existing = invoices.get(id)
      if (!existing) {
        throw new Error('الفاتورة المطلوبة غير موجودة.')
      }
      if (existing.status === 'draft') {
        throw new Error('المسودة تُحذف مباشرة ولا تُلغى.')
      }
      if (existing.status === 'cancelled') {
        // إلغاء مكرر: إعادة الحالة نفسها دون إرجاع كمية ثانٍ
        return cloneInvoice(existing)
      }
      if (!reason.trim()) {
        throw new Error('إلغاء فاتورة مصدرة يتطلب سببًا موثقًا.')
      }
      await inventory.restoreStock(
        existing.input.lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
        })),
        `cancel:${existing.id}`,
      )
      existing.status = 'cancelled'
      existing.cancelReason = reason.trim()
      // الرقم يبقى محجوزًا في usedNumbers ولا يُعاد استخدامه
      return cloneInvoice(existing)
    },

    async listInvoices() {
      await delay(delayMs)
      return [...invoices.values()].map(cloneInvoice)
    },
  }
}

// خدمة التطبيق الافتراضية: حالة واحدة أثناء جلسة التشغيل
export const mockSalesInvoiceService = createMockSalesInvoiceService()
